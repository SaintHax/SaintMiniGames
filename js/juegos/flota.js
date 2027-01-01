/* Hundir la flota: dos tableros de 10 por 10. Dónde están los barcos de cada uno solo lo sabe quien lleva la partida. */
{
const N=10,LETRAS='ABCDEFGHIJ';
const FLOTAS=[[5,4,3,3,2],[4,3,3,2,2,2,1,1,1,1]];
/* dibujo de cada barco y su nombre, según la flota elegida */
const TIPO=[['por','aco','cru','sub','des'],['aco','cru','cru','des','des','des','sub','sub','sub','sub']];
const NOMBRE={por:'Portaaviones',aco:'Acorazado',cru:'Crucero',sub:'Submarino',des:'Destructor'};
const casilla=c=>LETRAS[c/N|0]+(c%N+1);
const celdas=(c,v,l)=>rango(l).map(k=>c+k*(v?N:1));
const dentro=(c,v,l)=>Number.isInteger(c)&&c>=0&&c<N*N&&(v?(c/N|0)+l<=N:c%N+l<=N);
const cerca=(a,b)=>Math.abs(a%N-b%N)<=1&&Math.abs((a/N|0)-(b/N|0))<=1;
/* ¿cabe aquí un barco con estos otros ya puestos? otros: [[casilla, vertical, largo]] */
const cabe=(otros,c,v,l,sep)=>{if(!dentro(c,v,l))return false;const m=celdas(c,v,l);return otros.every(([c2,v2,l2])=>celdas(c2,v2,l2).every(x=>m.every(y=>sep?!cerca(x,y):x!==y)))};
function coloca(fl,sep){
  for(;;){const r=[];
    for(const l of fl){const h=[];for(const v of l>1?[0,1]:[0])for(let c=0;c<N*N;c++)if(cabe(r,c,v,l,sep))h.push([c,v,l]);if(!h.length)break;r.push(elige(h))}
    if(r.length===fl.length)return r.map(([c,v])=>[c,v])}}
const suyas=b=>celdas(b.c,b.v,b.l);
const hundidos=(s,q)=>s.b[q].filter(b=>suyas(b).every(c=>s.d[q][c]===2));
const quedan=(s,q)=>s.fl.length-hundidos(s,q).length;
const libres=(s,q)=>rango(N*N).filter(c=>!s.d[q][c]);
const tiros=(s,p)=>s.dis===2?Math.min(quedan(s,p),libres(s,1-p).length):1;
const otros=(s,b,i)=>b.flatMap(([c,v],j)=>j===i?[]:[[c,v,s.fl[j]]]);
/* Sitio válido más cercano a (x, y), en casillas, para el barco i; lim: hasta dónde se busca */
const encaja=(s,b,i,x,y,v,lim)=>{let m=lim,r=null;for(let c=0;c<N*N;c++){const d=Math.hypot(c%N-x,(c/N|0)-y);if(d<m&&cabe(otros(s,b,i),c,v,s.fl[i],s.sep)){m=d;r=c}}return r};
const gira=(s,b,i)=>{const [c,v]=b[i],m=(s.fl[i]-1)/2,x=c%N+(v?-m:m),y=(c/N|0)+(v?m:-m),r=s.fl[i]>1?encaja(s,b,i,x,y,1-v,99):null;if(r!==null)b[i]=[r,1-v];return r!==null};

/* ---------- Dibujo ---------- */
const L=40;
const grad=id=>`<linearGradient id="${id}c" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#f1f4ff"/><stop offset=".5" stop-color="#aab2e6"/><stop offset="1" stop-color="#565d9c"/></linearGradient><linearGradient id="${id}k" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#7982c4"/><stop offset="1" stop-color="#3a3f78"/></linearGradient><linearGradient id="${id}m" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="400" y2="400"><stop stop-color="#0d4a86"/><stop offset=".5" stop-color="#152c78"/><stop offset="1" stop-color="#2b1a6b"/></linearGradient><radialGradient id="${id}f"><stop stop-color="#fff6cf"/><stop offset=".35" stop-color="#ffc23d"/><stop offset=".75" stop-color="#ff5a1f"/><stop offset="1" stop-color="#d01840"/></radialGradient>`;
/* Barco visto desde arriba, con la proa a la derecha; l casillas de 40 */
function casco(id,tipo,l,c){
  const w=l*L,u=x=>`url(#${id+x})`,
    torre=(x,d=1,k=1)=>`<g transform="translate(${x} 20) scale(${d*k} ${k})"><path d="M4-2.600H16M4 2.600H16" stroke="#10132f" stroke-width="2.600" stroke-linecap="round"/><path d="M-6-5.500H3L7-3V3L3 5.500H-6L-8 2.500V-2.500z" fill="${u('c')}" stroke="#10132f" stroke-width="1.200"/></g>`,
    caja=(x,y,a,h,f='c')=>`<rect x="${x}" y="${y}" width="${a}" height="${h}" rx="2.500" fill="${u(f)}" stroke="#10132f" stroke-width="1.100"/>`,
    chim=x=>`<ellipse cx="${x}" cy="20" rx="4.200" ry="3.400" fill="#10132f" stroke="#c9d0ff" stroke-width="1.300"/>`;
  let d,x='';
  if(tipo==='por'){d=`M8 6H${w-34}L${w-8} 11Q${w-3} 20 ${w-8} 29L${w-30} 34H30L22 36H8Q4 36 4 31V11Q4 6 8 6z`;
    x=`<path d="M12 29L${w-16} 17" stroke="${c}" stroke-width="9" opacity=".35" stroke-linecap="round"/><path d="M14 28.700L${w-18} 17.200" stroke="#fff" stroke-width="1.700" stroke-dasharray="9 7"/>${caja(w*.56,8,26,7)}<circle cx="${w*.56+19}" cy="11.500" r="2" fill="#10132f"/>${[[30,14],[56,13],[w*.46,12]].map(([a,b])=>`<path d="M${a-6} ${b}H${a+7}M${a+1} ${b}L${a-3} ${b-5}M${a+1} ${b}L${a-3} ${b+5}M${a-6} ${b-2}V${b+2}" stroke="#10132f" stroke-width="2" stroke-linecap="round"/>`).join('')}`}
  else if(tipo==='sub'){d=l===1?'M5 20Q7 12 18 12H24Q34 13 36 20 34 27 24 28H18Q7 28 5 20z':`M4 20Q10 11 26 11H${w-26}Q${w-6} 12 ${w-3} 20 ${w-6} 28 ${w-26} 29H26Q10 29 4 20z`;
    x=l===1?`<ellipse cx="21" cy="20" rx="7" ry="4" fill="${u('k')}" stroke="#10132f" stroke-width="1.100"/><circle cx="23" cy="20" r="1.700" fill="${c}"/>`:`<path d="M12 12L6 7M12 28L6 33" stroke="#565d9c" stroke-width="4" stroke-linecap="round"/><path d="M26 16H${w-28}" stroke="#fff" stroke-width="1.600" opacity=".6" stroke-linecap="round"/><ellipse cx="${w*.54}" cy="20" rx="15" ry="6" fill="${u('k')}" stroke="#10132f" stroke-width="1.200"/><circle cx="${w*.54+6}" cy="20" r="2.300" fill="${c}"/><path d="M${w*.54-9} 20h7" stroke="#c9d0ff" stroke-width="1.600" stroke-linecap="round"/>${[30,40,w-36].map(a=>`<path d="M${a} 17v6" stroke="#10132f" stroke-width="1.300" opacity=".6"/>`).join('')}`}
  else{d=`M9 9H${w-30}Q${w-12} 11 ${w-3} 20 ${w-12} 29 ${w-30} 31H9Q4 31 4 26V14Q4 9 9 9z`;
    const m=w*.47;x=`<path d="M11 13.500H${w-30}Q${w-18} 15 ${w-12} 20 ${w-18} 25 ${w-30} 26.500H11Q8.500 26.500 8.500 24V16Q8.500 13.500 11 13.500z" fill="${u('k')}" opacity=".75"/><path d="M${w-22} 20H${w-9}" stroke="${c}" stroke-width="2.400" stroke-linecap="round"/>`+
      (l===4?torre(24,-1)+chim(m-16)+caja(m-7,12.500,24,15)+caja(m+1,16,9,8,'k')+torre(w-60)+torre(w-37,1,.86):l===3?torre(21,-1,.9)+chim(m-9)+caja(m-1,13.500,19,13)+caja(m+5,16.500,7,7,'k')+torre(w-36,1,.95):chim(17)+caja(25,14,15,12)+caja(30,17,6,6,'k')+torre(w-28,1,.78))}
  return `<path d="${d}" transform="translate(1.500 3)" fill="#04061c" opacity=".55"/><path d="${d}" fill="${u('c')}" stroke="${c}" stroke-width="2.200" stroke-linejoin="round"/>${x}`}
const pon=(c,v,l)=>v?`translate(${c%N*L} ${((c/N|0)+l)*L}) rotate(-90)`:`translate(${c%N*L} ${(c/N|0)*L})`;
const centro=c=>[c%N*L+20,(c/N|0)*L+20];
const agua='<circle r="11" fill="none" stroke="#9fe9ff" stroke-width="2" opacity=".55"/><circle r="5" fill="#dff8ff"/>';
const fuego=id=>`<path d="M0-16L4-7 12-12 9-3 17 1 8 4 10 13 2 8-4 16-5 7-14 10-9 2-17-3-8-5-10-14-2-8z" fill="url(#${id}f)" stroke="#2a0620" stroke-width="1.400" stroke-linejoin="round"/><circle r="3.600" fill="#fffbe6"/>`;
const mar=(id,w=N,h=N)=>`<rect width="${w*L}" height="${h*L}" rx="9" fill="url(#${id}m)"/><g fill="none" stroke="#7fd6ff" stroke-width="1.600" stroke-linecap="round" opacity=".2">${rango(w*h).filter(i=>(i*7+(i/w|0)*3)%5===0).map(i=>`<path d="M${i%w*L+9} ${(i/w|0)*L+22}q5.500-5 11 0t11 0"/>`).join('')}</g><path d="${rango(w-1).map(i=>`M${(i+1)*L} 0V${h*L}`).join('')}${rango(h-1).map(i=>`M0 ${(i+1)*L}H${w*L}`).join('')}" stroke="#8fb6ff" stroke-opacity=".3" stroke-width="1.100"/>`;
/* q: de quién es el tablero. o: cls, col, extra (encima de todo), barcos (si no, los del estado) */
function tablero(s,q,o){
  const id='fl'+q,hu=hundidos(s,q),ult=s.ult&&s.ult.q===q?s.ult.c:[],b=o.barcos||s.b[q];
  return `<svg class="ftab ${o.cls||''}" style="--d:${o.col}" viewBox="-25 -25 427 427" role="group" aria-label="${o.nom}"><defs>${grad(id)}</defs>
  <g class="fcoo" text-anchor="middle">${rango(N).map(i=>`<text x="${i*L+20}" y="-7">${i+1}</text><text x="-12.500" y="${i*L+26}">${LETRAS[i]}</text>`).join('')}</g>${mar(id)}<rect x="-1" y="-1" width="402" height="402" rx="10" fill="none" stroke="${o.col}" stroke-width="2.600"/>
  ${o.pon?'':b.map(x=>{const h=hu.includes(x);return `<g class="fb ${h?'hun':''} ${h&&s.ult&&s.ult.h.includes(x.i)&&s.ult.q===q?'nue':''} ${o.oculta&&!h?'vis':''}"><g transform="${pon(x.c,x.v,x.l)}">${casco(id,TIPO[s.nf][x.i],x.l,o.col)}</g></g>`}).join('')}
  ${s.d[q].map((m,c)=>{if(!m)return '';const [x,y]=centro(c),n=ult.includes(c);return `<g transform="translate(${x} ${y})"><g class="${m===2?'toc':'agu'} ${n?'nue':''}" ${n&&ult.length>1?`style="--r:${ult.indexOf(c)*130}ms"`:''}>${n?`<circle class="onda" r="18" fill="none" stroke="${m===2?'#ffb13d':'#bff1ff'}" stroke-width="3"/><circle class="bala" r="6" fill="#fff"/>`:''}<g class="mar">${m===2?fuego(id):agua}</g></g>${n?'<path class="mira" d="M-17-10V-17H-10M10-17H17V-10M17 10V17H10M-10 17H-17V10" fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/>':''}</g>`}).join('')}
  ${o.extra||''}</svg>`}
/* Lo que queda de una flota, en pequeño */
const lista=(s,q,nom,col)=>{const hu=hundidos(s,q).map(b=>b.i);return `<div class="flis" style="--d:${col}"><span>${nom}</span><div>${s.fl.map((l,i)=>`<svg viewBox="0 3 ${l*L} 34" style="--l:${l}" class="${hu.includes(i)?'no':''}" role="img" aria-label="${NOMBRE[TIPO[s.nf][i]]}${hu.includes(i)?', hundido':''}">${casco('fl'+q,TIPO[s.nf][i],l,col)}</svg>`).join('')}</div></div>`};

let oido='';
JUEGOS.flota={nombre:'Hundir la flota',min:2,max:2,
  ops:[{k:'dis',t:'Disparos',v:[[0,'Uno por turno'],[1,'Repite quien acierta'],[2,'Salva']],d:0},{k:'nf',t:'Flota',v:[[0,'5 barcos'],[1,'10 barcos']],d:0},{k:'sep',t:'Barcos pegados',v:[[0,'Se permiten'],[1,'No se permiten']],d:0}],
  reglas:['Cada jugador coloca su flota en secreto en un mar de 10 por 10 casillas. Gana quien hunda antes toda la flota del rival.','<b>Colocar:</b> arrastra un barco para moverlo y tócalo para girarlo. Van en horizontal o en vertical, nunca uno encima de otro.','<b>Disparar:</b> elige una casilla del mar rival. Si no hay nada es agua; si hay un barco, tocado. Cuando todas sus casillas están tocadas, hundido.','<b>5 barcos:</b> portaaviones (5 casillas), acorazado (4), crucero (3), submarino (3) y destructor (2).','<b>10 barcos:</b> un acorazado (4), dos cruceros (3), tres destructores (2) y cuatro submarinos (1).','<b>Repite quien acierta:</b> si tocas un barco, vuelves a disparar.','<b>Salva:</b> en cada turno disparas a la vez tantos tiros como barcos te queden a flote.'],
  crea:(n,o,ini)=>({nf:o.nf,fl:FLOTAS[o.nf],dis:o.dis,sep:o.sep,fase:'pon',ok:[0,0],b:[[],[]],d:[0,1].map(()=>Array(N*N).fill(0)),n:[0,0],t:ini%2,k:0}),
  oculto:()=>true,
  turnos:s=>s.fase==='pon'?[0,1].filter(p=>!s.ok[p]):[s.t],
  jugadas:(s,p)=>s.fase==='pon'?[{b:coloca(s.fl,s.sep)}]:s.dis===2?[baraja(libres(s,1-p)).slice(0,tiros(s,p))]:libres(s,1-p).map(c=>[c]),
  vale(s,p,m){
    if(s.fase==='pon')return !!m&&Array.isArray(m.b)&&m.b.length===s.fl.length&&m.b.every(x=>Array.isArray(x)&&x.length===2&&(x[1]===0||x[1]===1)&&dentro(x[0],x[1],1))&&m.b.every(([c,v],i)=>cabe(otros(s,m.b,i),c,v,s.fl[i],s.sep));
    return Array.isArray(m)&&m.length===tiros(s,p)&&new Set(m).size===m.length&&m.every(c=>Number.isInteger(c)&&c>=0&&c<N*N&&!s.d[1-p][c])},
  aplica(s,p,m){
    s.k++;
    if(s.fase==='pon'){s.b[p]=m.b.map(([c,v],i)=>({c,v,l:s.fl[i],i}));s.ok[p]=1;if(s.ok[0]&&s.ok[1]){s.fase='tira';s.msg=`Empieza {${s.t}}`}return}
    const q=1-p,antes=hundidos(s,q).map(b=>b.i),mapa=new Set(s.b[q].flatMap(suyas));let to=0;
    for(const c of m){const h=mapa.has(c);s.d[q][c]=h?2:1;if(h)to++}s.n[p]+=m.length;
    const hu=hundidos(s,q).filter(b=>!antes.includes(b.i)),nom=hu.map(b=>NOMBRE[TIPO[s.nf][b.i]].toLowerCase()),ag=m.length-to;
    s.ult={q,c:m,h:hu.map(b=>b.i),to};
    s.tit=hu.length?hu.length>1?`¡${hu.length} hundidos!`:'¡Hundido!':to?to>1?`¡${to} tocados!`:'¡Tocado!':'Agua';
    s.msg=m.length===1?`{${p}} dispara a ${casilla(m[0])}`+(hu.length?` y hunde el ${nom[0]}`:to?' y toca un barco':''):`{${p}}: ${[to&&`${to} ${to>1?'tocados':'tocado'}`,ag&&`${ag} al agua`].filter(Boolean).join(' y ')}${hu.length?`. Hunde: ${nom.join(', ')}`:''}`;
    s.auto=(hu.length?1900:to?1400:1150)+(m.length-1)*130;if(!quedan(s,q))s.auto+=600},
  tic(s){const p=1-s.ult.q;delete s.auto;delete s.tit;
    if(!quedan(s,1-p)){s.over={g:[p]};s.msg=`{${p}} gana en ${s.n[p]} disparos`;return}
    if(s.ult.c.length===1&&!s.ult.to)s.msg+=': agua';
    if(!(s.dis===1&&s.ult.to))s.t=1-p},
  /* del rival solo se ven los barcos ya hundidos */
  vista(s,p){if(!s.over)for(const q of [0,1])if(q!==p)s.b[q]=hundidos(s,q);return s},
  ia(s,p,nv){
    if(s.fase==='pon')return {b:coloca(s.fl,s.sep)};
    const q=1-p,d=s.d[q].slice(),hu=hundidos(s,q),hc=new Set(hu.flatMap(suyas)),fl=s.fl.filter((_,i)=>!hu.some(b=>b.i===i)),no=new Set(hc);
    if(s.sep){hc.forEach(h=>rango(N*N).forEach(c=>{if(cerca(c,h))no.add(c)}));d.forEach((x,h)=>{if(x===2&&!hc.has(h))for(const [i,j] of [[-1,-1],[1,-1],[-1,1],[1,1]]){const a=h%N+i,b=(h/N|0)+j;if(a>=0&&a<N&&b>=0&&b<N)no.add(b*N+a)}})}
    const her=rango(N*N).filter(c=>d[c]===2&&!hc.has(c)),out=[];
    const uno=()=>{const lib=rango(N*N).filter(c=>!d[c]),pe=Array(N*N).fill(0);
      if(nv===0){const al=lib.filter(c=>her.some(h=>cerca(c,h)&&(c%N===h%N||(c/N|0)===(h/N|0))));return elige(al.length&&azar(10)<7?al:lib)}
      for(const con of her.length?[1,0]:[0]){ // primero, los sitios que pasan por lo ya tocado
        for(const l of fl)for(const v of l>1?[0,1]:[0])for(let c=0;c<N*N;c++){if(!dentro(c,v,l))continue;const m=celdas(c,v,l);if(m.some(x=>d[x]===1||no.has(x)))continue;
          const t=m.filter(x=>d[x]===2).length;if(con?!t:t)continue;const w=con?20**t:1;for(const x of m)if(!d[x])pe[x]+=w}
        if(pe.some(Boolean)){const c=lib.filter(x=>pe[x]);if(nv===1&&!con){const par=c.filter(x=>(x%N+(x/N|0))%2===0);return elige(par.length?par:c)}return elige(mejores(c,x=>pe[x]))}}
      return elige(lib)};
    for(let i=tiros(s,p);i>0;i--){const c=uno();out.push(c);d[c]=1}
    return out},
  info:(s,p)=>s.fase==='pon'?s.ok[p]?'Flota lista':'Colocando la flota':(n=>n===1?'1 barco a flote':`${n} barcos a flote`)(quedan(s,p)),
  pie:(s,yo,u)=>!u.puede?'':s.fase==='pon'?'<p>Arrastra un barco para moverlo y tócalo para girarlo.</p>':s.dis===2?`<p>Elige ${tiros(s,yo)} ${tiros(s,yo)>1?'casillas':'casilla'}: llevas ${u.cam&&u.cam.k===s.k&&u.cam.q?u.cam.q.length:0}</p>`:'',
  ui(u,v,s,p){if(!u.puede)return;
    if(s.fase==='pon'){if(!u.cam||!u.cam.b)return;
      if(v==='listo')return {b:u.cam.b};
      if(v==='azar'){u.cam={...u.cam,b:coloca(s.fl,s.sep)};return}
      if(v.g!==undefined&&!gira(s,u.cam.b,v.g)&&s.fl[v.g]>1)avisa('Aquí no cabe girado. Muévelo primero.');return}
    if(v.t===undefined)return;const q=u.cam&&u.cam.k===s.k&&u.cam.q?u.cam.q.slice():[],i=q.indexOf(v.t);i<0?q.push(v.t):q.splice(i,1);
    if(q.length>=tiros(s,p)){u.cam=null;return q}u.cam={k:s.k,q}},
  son(s){const k=(typeof M==='object'?M.num:0)+'|'+s.k+'|'+s.t;if(k===oido)return [];const mismo=oido.startsWith(k.slice(0,k.lastIndexOf('|')+1));oido=k;
    if(s.fase==='pon')return [[300,0,.05,220]];if(!s.ult)return 'turno';if(mismo)return 'turno';if(!s.auto)return [];
    const r=[[1500,0,.3,420,'sine',.35]];s.ult.c.forEach((c,i)=>{const t=.3+i*.13;if(s.d[s.ult.q][c]===2)r.push([2600,t,.4,120,'ruido',2.6],[130,t,.35,40,'sine',4]);else r.push([900,t,.3,2600,'ruido',.9],[420,t+.02,.16,140,'sine',.9])});
    if(s.ult.h.length){const t=.55+s.ult.c.length*.13;r.push([900,t,1,60,'ruido',3],[95,t,1,32,'sine',5],[300,t+.25,.9,70,'sawtooth',.35])}return r},
  pinta(s,yo,u){
    if(s.fase==='pon'&&yo>=0){
      if(!s.ok[yo]&&(!u.cam||!u.cam.b||u.cam.p!==yo))u.cam={p:yo,b:coloca(s.fl,s.sep)};
      const b=s.ok[yo]?s.b[yo].map(x=>[x.c,x.v]):u.cam.b,id='fl'+yo,ti=TIPO[s.nf],g=[...new Set(ti)];
      const piezas=b.map(([c,v],i)=>{const l=s.fl[i];return `<g class="fm" data-b="${i}" ${u.puede?`${du({g:i})} tabindex="0" role="button"`:''} aria-label="${NOMBRE[ti[i]]}, ${casilla(c)}, ${v?'vertical':'horizontal'}"><rect class="fsi" x="${c%N*L+1.500}" y="${(c/N|0)*L+1.500}" width="${(v?1:l)*L-3}" height="${(v?l:1)*L-3}" rx="9"/><g transform="${pon(c,v,l)}">${casco(id,ti[i],l,u.col[yo])}</g></g>`}).join('');
      return `<div class="flota fpon">${tablero(s,yo,{pon:1,cls:'gra',col:u.col[yo],nom:'Tu mar',extra:piezas})}<div class="flad"><div class="fnom">${g.map(t=>{const i=ti.indexOf(t),n=ti.filter(x=>x===t).length,l=s.fl[i];return `<div><svg viewBox="0 3 ${l*L} 34" style="--l:${l}" aria-hidden="true">${casco(id,t,l,u.col[yo])}</svg><b>${NOMBRE[t]}</b><span>${n>1?n+' de ':''}${l} ${l>1?'casillas':'casilla'}</span></div>`}).join('')}</div><div class="fbot"><button class="bt gr" ${u.puede?du('azar'):'disabled'}>Al azar</button><button class="bt pri gr" ${u.puede?du('listo'):'disabled'}>Listo</button></div></div></div>`}
    const v=yo>=0?yo:s.over?s.over.g[0]:0,q=1-v,sal=s.dis===2,ya=u.puede&&u.cam&&u.cam.k===s.k&&u.cam.q||[];
    const cel=u.puede&&s.fase==='tira'&&!s.auto?libres(s,q).map(c=>`<g class="fce ${ya.includes(c)?'sel':''}" ${sal?du({t:c}):dm([c])} tabindex="0" role="button" aria-label="${casilla(c)}"><rect x="${c%N*L}" y="${(c/N|0)*L}" width="40" height="40" fill="transparent"/><g transform="translate(${centro(c)})"><circle r="11"/><path d="M0-17V-6M0 6V17M-17 0H-6M6 0H17"/></g></g>`).join(''):'';
    return `<div class="flota">${tablero(s,q,{cls:'gra',col:u.col[q],nom:'Mar de '+u.nom[q],oculta:1,extra:cel})}<div class="flad">${lista(s,q,'Flota de '+u.nom[q],u.col[q])}${tablero(s,v,{cls:'peq',col:u.col[v],nom:'Mar de '+u.nom[v]})}${lista(s,v,yo>=0&&!u.gente?'Tu flota':'Flota de '+u.nom[v],u.col[v])}</div></div>`},
  /* flechas: mueven el barco o la casilla elegida con el teclado */
  teclaVivo(e){const f={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key],a=document.activeElement;if(!f||!a||!a.closest)return;
    const b=a.closest('.fm[data-u]'),c=a.closest('.fce');
    if(b){e.preventDefault();const i=+b.dataset.b,cam=M.u.cam,[x,v]=cam.b[i],X=x%N+f[0],Y=(x/N|0)+f[1];if(X>=0&&X<N&&Y>=0&&Y<N&&cabe(otros(M.s,cam.b,i),Y*N+X,v,M.s.fl[i],M.s.sep)){cam.b[i]=[Y*N+X,v];pinta(false)}}
    else if(c){e.preventDefault();const l=[...document.querySelectorAll('.fce')],n=g=>{const r=g.querySelector('rect');return [r.getAttribute('x')/L,r.getAttribute('y')/L]},[x,y]=n(c);
      const s=l.map(g=>[g,...n(g)]).filter(([,i,j])=>(i-x)*f[0]+(j-y)*f[1]>0).sort((p,q)=>{const d=([,i,j])=>f[0]?Math.abs(i-x)+Math.abs(j-y)*3:Math.abs(j-y)+Math.abs(i-x)*3;return d(p)-d(q)})[0];if(s)s[0].focus()}},
  _:{N,FLOTAS,coloca,cabe,celdas,hundidos,gira,tiros,arte(){const id='flp',B='#ff2bd6';
    const b=(x,y,v,l,t)=>`<g transform="translate(${x*L} ${(y+(v?l:0))*L})${v?' rotate(-90)':''}">${casco(id,t,l,B)}</g>`,en=(x,y,d)=>`<g transform="translate(${x*L+20} ${y*L+20})">${d}</g>`;
    return `<defs>${grad(id)}</defs><rect x="8" y="12" width="148" height="92" rx="10" fill="#000" opacity=".45"/><g transform="translate(8 9) scale(.6)">${mar(id,6,4).replace('height="160" rx="9"','height="160" rx="12"')}<rect x="-1" y="-1" width="242" height="162" rx="13" fill="none" stroke="url(#gT)" stroke-width="5"/>${b(1,1,0,4,'aco')}${b(0,1,1,3,'sub')}${b(3,3,0,2,'des')}${en(2,1,fuego(id))}${en(3,1,fuego(id))}${en(1,0,agua)}${en(4,2,agua)}${en(1,3,agua)}${en(5,0,agua)}</g>`}}
};

/* ---------- Arrastrar los barcos al colocarlos ---------- */
if(typeof addEventListener==='function'){
  let asa=null;const pieza=()=>document.querySelector(`.fpon .fm[data-b="${asa.i}"]`);
  const sitio=()=>{const s=M.s,b=M.u.cam.b,[c,v]=b[asa.i];return encaja(s,b,asa.i,c%N+asa.dx/L,(c/N|0)+asa.dy/L,v,1.300)};
  const puede=()=>M.id==='flota'&&M.pant==='mesa'&&M.s&&M.s.fase==='pon'&&M.u.puede&&M.u.cam&&M.u.cam.b;
  addEventListener('pointerdown',e=>{const g=!asa&&!e.button&&e.target.closest&&e.target.closest('.fpon .fm[data-u]');if(!g||!puede())return;
    asa={id:e.pointerId,i:+g.dataset.b,x:e.clientX,y:e.clientY,k:427/g.ownerSVGElement.getBoundingClientRect().width,va:false}});
  addEventListener('pointermove',e=>{if(!asa||e.pointerId!==asa.id)return;if(!puede())return asa=null;
    asa.dx=(e.clientX-asa.x)*asa.k;asa.dy=(e.clientY-asa.y)*asa.k;if(!asa.va&&Math.hypot(e.clientX-asa.x,e.clientY-asa.y)<7)return;asa.va=true;
    const g=pieza();if(!g)return asa=null;if(!g.classList.contains('lle')){g.classList.add('lle');g.parentNode.append(g)}g.style.transform=`translate(${asa.dx}px,${asa.dy}px)`;g.classList.toggle('mal',sitio()===null)});
  const suelta=e=>{if(!asa||e.pointerId!==asa.id)return;if(asa.va&&puede()){if(e.type==='pointerup'){saltaClic=true;setTimeout(()=>saltaClic=false,0);const c=sitio();if(c!==null){M.u.cam.b[asa.i]=[c,M.u.cam.b[asa.i][1]];suena('pon')}}asa=null;pinta(false)}asa=null};
  addEventListener('pointerup',suelta);addEventListener('pointercancel',suelta);
}
}
