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
/* ---------- Piezas ---------- */
const FIG=[,
 'M50 17a14 14 0 0 1 9 24.800L62 47H56C57 59 61 67 68 76H32C39 67 43 59 44 47H38L41 41.800A14 14 0 0 1 50 17z',
 'M33 76C32 60 48 56 49 43 43 49 37 53 31 52 23 51 20 43 25 37 31 30 33 23 42 18L43 8 52 15C68 18 77 34 75 54 74 63 72 69 72 76z',
 'M50 13C62 22 67 30 67 38 67 45 63 49 58 51L61 56H57C58 64 61 70 66 76H34C39 70 42 64 43 56H39L42 51C37 49 33 45 33 38 33 30 38 22 50 13z',
 'M27 16H37V24H45V16H55V24H63V16H73V35L65 42C65 55 66 66 70 76H30C34 66 35 55 35 42L27 35z',
 'M19 27L34 44 34 19 47 41 50 15 53 41 66 19 66 44 81 27 70 57H66C66 64 68 70 71 76H29C32 70 34 64 34 57H30z',
 'M50 27C56 20 76 21 77 36 78 46 69 52 66 58H63C63 65 66 71 70 76H30C34 71 37 65 37 58H34C31 52 22 46 23 36 24 21 44 20 50 27z'];
const EXTRA=[,'','<circle cx="45" cy="29" r="3.400" fill="#0b0a12"/><path d="M57 21C66 28 69 40 67 55M27 45l5-1.500" fill="none" stroke="#0b0a12" stroke-width="2.800" stroke-linecap="round" opacity=".6"/>','<circle cx="50" cy="11" r="5" fill="url(#gO)" stroke="#0b0a12" stroke-width="2"/><path d="M50 25V42M43 33H57" stroke="#0b0a12" stroke-width="3" stroke-linecap="round" opacity=".6"/>','<path d="M36 42H64M36 60H64" stroke="#0b0a12" stroke-width="2.800" opacity=".5"/>',
 [[19,25],[34,17],[50,13],[66,17],[81,25]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4.800" fill="url(#gO)" stroke="#0b0a12" stroke-width="2"/>`).join('')+'<path d="M32 57H68" stroke="url(#gO)" stroke-width="4"/>',
 '<path d="M50 4V24M42.500 11.500H57.500" stroke="#0b0a12" stroke-width="9.500" stroke-linecap="round"/><path d="M50 4V24M42.500 11.500H57.500" stroke="url(#gO)" stroke-width="5.200" stroke-linecap="round"/><path d="M50 30V53" stroke="#0b0a12" stroke-width="2.800" stroke-linecap="round" opacity=".45"/><path d="M35 58H65" stroke="url(#gO)" stroke-width="4"/>'];
const BRI=[,'M42 24a10 10 0 0 0-1 11M46 50C45 60 42 66 38 73','M46 19C37 24 36 32 29 40','M42 29C38 34 37 40 41 44M46 58C45 65 43 69 40 73','M31 20V33L39 40C39 54 38 63 35 73','M38 55L37 47M38 62C37 67 36 70 34 73','M29 32C27 41 34 46 38 54M41 62C40 67 38 70 35 73'];
const dib=(a,c)=>{const id=tinte(c),os=mezcla(hondo(c),'#0b0a12',.72);return `<ellipse cx="50" cy="91" rx="33" ry="6" fill="#000" opacity=".4"/><g stroke="${os}" stroke-width="3" stroke-linejoin="round"><path d="${FIG[a]}" fill="url(#${id})"/><path d="M22 91C21 82 27 77 33 75H67C73 77 79 82 78 91C70 95 30 95 22 91z" fill="url(#${id}l)"/></g><path d="M28 84C40 88 60 88 72 84" fill="none" stroke="#fff" stroke-width="1.800" opacity=".45" stroke-linecap="round"/><path d="${BRI[a]}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/>${EXTRA[a]}`};
const figura=(a,c)=>`<svg viewBox="0 0 100 100" aria-hidden="true">${dib(a,c)}</svg>`;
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
