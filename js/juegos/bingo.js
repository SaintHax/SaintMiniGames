{
/* Bingo de 90 bolas. Cartón: 27 casillas (3 filas de 9), 0 = hueco; 5 números por fila y uno o dos por columna. */
const TONO=['#00e5ff','#2f8bff','#9d6bff','#ff2bd6','#ff3b5c','#ff6a3d','#ffb61f','#2ee89a','#1fd18a'],VEL=[6500,4500,2800],VER=2800,ACIERTA=[.35,.7,1];
const col=n=>Math.min(8,n/10|0),FILAS=[0,1,2];
function carton(){
  for(;;){
    const f=FILAS.map(()=>baraja(rango(9).map(i=>i<5?1:0))),c=rango(9).map(i=>f[0][i]+f[1][i]+f[2][i]);if(c.some(x=>x<1||x>2))continue;
    const r=Array(27).fill(0);
    c.forEach((k,i)=>{const de=i?i*10:1,a=i===8?90:i*10+9,v=baraja(rango(a-de+1).map(x=>x+de)).slice(0,k).sort((x,y)=>x-y);FILAS.forEach(j=>{if(f[j][i])r[j*9+i]=v.shift()})});return r}
}
const nums=c=>c.filter(Boolean),fila=(c,j)=>nums(c.slice(j*9,j*9+9));
const cumple=(c,q,sale)=>q==='bingo'?nums(c).every(sale):FILAS.some(j=>fila(c,j).every(sale));
const tiene=(s,p,q)=>s.car[p].some(c=>cumple(c,q,n=>s.bol.includes(n)));
const mejor=(s,p)=>mejores(s.car[p],c=>nums(c).filter(n=>s.bol.includes(n)).length)[0];
const pide=(s,p)=>tiene(s,p,'bingo')?'bingo':s.linea&&!s.lin&&tiene(s,p,'linea')?'linea':null; // lo que puede cantar ahora
const puede=(s,p,q)=>!!s.man&&!s.over&&(q==='bingo'||q==='linea'&&!!s.linea&&!s.lin)&&(!s.ver||s.ver.q===q&&!s.ver.p.includes(p))&&tiene(s,p,q);
const lista=ps=>ps.map(p=>`{${p}}`).join(' y ');
function canta(s,q,ps){s.ver={q,p:ps};s.auto=VER;s.msg='Se comprueba el cartón'}
const bola=(n,cls='')=>{const c=TONO[col(n)];return `<svg class="bol ${cls}" viewBox="0 0 100 100" role="img" aria-label="Bola ${n}"><circle cx="50" cy="50" r="47" fill="url(#${tinte(c)})"/><circle cx="50" cy="50" r="46" fill="none" stroke="#fff" stroke-width="1.600" opacity=".4"/><circle cx="50" cy="52" r="30" fill="#0b0a12" opacity=".35"/><circle cx="50" cy="50" r="29.500" fill="url(#gH)"/><text x="50" y="62.500" text-anchor="middle" font-size="35" font-weight="800" letter-spacing="-1.500" fill="#14131f" font-family="Segoe UI,system-ui,sans-serif">${n}</text><path d="M12 38A41 41 0 0 1 58 9.500C38 10 20 20 12 38z" fill="#fff" opacity=".6"/></svg>`};
/* La voz canta el número y después sus cifras, como en las salas. Respeta el botón de sonido. */
function voz(s,u){
  if(typeof speechSynthesis==='undefined')return;const k=s.ver?s.ver.q+s.bol.length:s.bol.length;if(u.voz===k)return;u.voz=k;if(mudo)return;
  const n=s.bol[s.bol.length-1],t=s.ver?(s.ver.q==='bingo'?'¡Bingo!':'¡Línea!'):s.over?'':!n?'Empezamos':n>9&&s.vel<2?`${n}. ${String(n).split('').join(', ')}`:String(n);if(!t)return;
  try{speechSynthesis.cancel();const d=new SpeechSynthesisUtterance(t);d.lang='es-ES';const v=speechSynthesis.getVoices();d.voice=v.find(x=>x.lang==='es-ES')||v.find(x=>x.lang.startsWith('es'))||null;d.rate=1.05;speechSynthesis.speak(d)}catch(e){}
}
/* Con más de MUCHOS jugadores cada pantalla recibe solo sus cartones y, de los demás, cuántos números les faltan */
const MUCHOS=6,faltan=(s,p)=>s.fal?s.fal[p]:15-nums(mejor(s,p)).filter(n=>s.bol.includes(n)).length;
JUEGOS.bingo={nombre:'Bingo',min:2,max:30,maxLocal:6,siempre:true,
  colores:n=>rango(n).map(i=>COLORES[i]||`hsl(${(i*47+20)%360} 85% ${i%2?72:62}%)`),
  vista(s,p){
    if(s.n<=MUCHOS)return s;const fal=rango(s.n).map(i=>faltan(s,i)),cerca=rango(s.n).sort((a,b)=>fal[a]-fal[b]),deja=[...(p>=0?[p]:cerca.slice(0,2)),...(s.over?s.over.g:[])];
    s.fal=fal;s.car=s.car.map((c,i)=>deja.includes(i)?c:[]);return s},
  /* lista compacta: primero quien mira y después los que están más cerca */
  orden:(s,yo)=>rango(s.n).sort((a,b)=>(b===yo)-(a===yo)||faltan(s,a)-faltan(s,b)||a-b),
  ops:[{k:'man',t:'Marcar los números',v:[[1,'A mano'],[0,'Automático']],d:1},{k:'car',t:'Cartones por jugador',v:[[1,1],[2,2],[3,3]],d:1},{k:'linea',t:'Se juega',v:[[1,'Línea y bingo'],[0,'Solo bingo']],d:1},{k:'vel',t:'Ritmo de las bolas',v:[[0,'Tranquilo'],[1,'Normal'],[2,'Rápido']],d:1}],
  conNivel:o=>!!o.man,
  reglas:['Hay 90 bolas. Cada cartón tiene 15 números, repartidos en 3 filas de 5.','Van saliendo bolas al azar. Marca los números de tus cartones que hayan salido.','<b>Línea:</b> la canta quien complete antes una fila. Solo hay una línea por partida.','<b>Bingo:</b> gana la partida quien complete antes un cartón entero.','<b>Cantar:</b> si marcas a mano, tienes que pulsar Línea o Bingo. Si se te pasa un número, puedes marcarlo más tarde, pero otro puede cantar antes que tú.','<b>Varios a la vez:</b> mientras se comprueba un cartón, quien también lo tenga puede cantar y comparte el premio.','<b>Automático:</b> los números se marcan y se cantan solos.'],
  crea:(n,o)=>({n,man:o.man,linea:o.linea,vel:o.vel,car:rango(n).map(()=>rango(o.car).map(carton)),bol:[],lin:null,ver:null,fase:'espera',k:0,sin:0,auto:2500,msg:''}),
  turnos:s=>rango(s.n),
  jugadas:(s,p)=>['linea','bingo'].filter(q=>puede(s,p,q)).map(q=>({q,p})),
  vale:(s,p,m)=>!!m&&m.p===p&&puede(s,p,m.q),
  aplica(s,p,m){s.k++;if(s.ver)s.ver.p.push(p);else canta(s,m.q,[p])},
  /* nv(p): nivel de la CPU que lleva ese asiento, o -1 si lo lleva una persona */
  tic(s,nv=()=>1){
    s.k++;s.auto=0;const cpus=(q,k=1)=>rango(s.n).filter(p=>nv(p)>=0&&Math.random()<ACIERTA[nv(p)]*k&&tiene(s,p,q)&&!(s.ver&&s.ver.p.includes(p)));
    if(s.ver){const v=s.ver;if(s.man)v.p.push(...cpus(v.q));v.p.sort((a,b)=>a-b);s.ver=null;s.fase='espera';
      if(v.q==='bingo'){s.over={g:v.p};s.msg=`Bingo en la bola ${s.bol.length}`;return}
      s.lin=v.p;s.msg=`Línea de ${lista(v.p)}`;s.auto=1500;return}
    if(s.fase==='bola'){s.fase='espera';for(const q of s.linea&&!s.lin?['bingo','linea']:['bingo']){const c=cpus(q);if(c.length)return canta(s,q,c)}
      s.auto=VEL[s.vel]*.4;return}
    if(s.bol.length===90){if(++s.sin>3){s.over={g:[]};s.msg='Nadie ha cantado bingo';return}s.fase='bola';s.auto=VEL[s.vel]*.6;return}
    s.bol.push(elige(rango(90).map(i=>i+1).filter(n=>!s.bol.includes(n))));if(!s.lin||s.bol.length%5===0)s.msg='';
    if(s.man){s.fase='bola';s.auto=VEL[s.vel]*.6;return}
    const q=s.linea&&!s.lin?'linea':'bingo',c=rango(s.n).filter(p=>tiene(s,p,q));
    if(c.length)canta(s,q,c);else s.auto=VEL[s.vel]},
  ia:(s,p)=>({q:pide(s,p),p}),
  lema:s=>s.ver?`${s.ver.p.map(p=>`<b>${esc(M.jug[p].nom)}</b>`).join(' y ')} ${s.ver.p.length>1?'cantan':'canta'} ${s.ver.q==='bingo'?'bingo':'línea'}`:s.linea&&!s.lin?'Se juega la <b>línea</b>':'Se juega el <b>bingo</b>',
  son:s=>s.ver?'premio':s.man&&s.fase==='espera'?'':'bola',
  info:(s,p)=>{const f=faltan(s,p);if(s.n>MUCHOS)return String(f);return [f?`${f===1?'Falta':'Faltan'} ${f}`:'Cartón completo',s.lin&&s.lin.includes(p)?'Línea':''].filter(Boolean).join(' · ')},
  bajo:(s,p)=>s.n>MUCHOS?'':`<div class="bmini">${mejor(s,p).map(n=>`<u class="${!n?'':s.bol.includes(n)?'si':'no'}"></u>`).join('')}</div>`,
  ui(u,v,s){const [p,k,n]=v,id=`${p}.${k}.${n}`,i=u.cam.indexOf(id);if(i>=0)u.cam.splice(i,1);else if(!s.bol.includes(n))return void avisa(`El ${n} todavía no ha salido`);else{u.cam.push(id);suena('luz')}},
  pinta(s,yo,u){
    const mios=u.gente||(yo>=0?[yo]:rango(s.n).filter(p=>s.car[p].length)),over=!!s.over,ven=over?[...mios,...s.over.g.filter(p=>!mios.includes(p))]:mios,sale=n=>s.bol.includes(n),jug=s.man&&!over&&yo>=0;
    if(!u.cam)u.cam=mios.flatMap(p=>s.car[p].flatMap((c,k)=>nums(c).filter(n=>s.bol.slice(0,-1).includes(n)).map(n=>`${p}.${k}.${n}`)));
    voz(s,u);
    const ult=s.bol[s.bol.length-1],porj=s.car[ven[0]].length,total=ven.length*porj,gc=ven.length===1||total<3?1:2,filas=Math.ceil(ven.length/gc)*porj;
    const grupo=p=>{
      const tapa=(k,n)=>jug?u.cam.includes(`${p}.${k}.${n}`):sale(n),listo=q=>s.car[p].some((c,k)=>cumple(c,q,n=>tapa(k,n)));
      const bot=(q,t,no)=>`<button class="bt gr ${listo(q)&&!no?'pri':''}" ${listo(q)&&puede(s,p,q)?dm({q,p}):'disabled'}>${t}</button>`;
      return `<section class="bgr" style="--c:${u.col[p]}">${s.car[p].map((c,k)=>{const q=nums(c).filter(n=>!tapa(k,n)).length;
        return `<div class="bcar ${over&&s.over.g.includes(p)&&!q?'gana':''}"><header>${u.ava?u.ava[p]:'<i></i>'}<b>${u.nom[p]}</b><span>${s.car[p].length>1?`Cartón ${k+1}`:''}</span></header><div class="bnum">${c.map((n,i)=>{if(!n)return '<i aria-hidden="true"></i>';const f=fila(c,i/9|0).every(x=>tapa(k,x)),cl=`${tapa(k,n)?'ya':''} ${f?'lin':''}`;
          return jug?`<button class="${cl}" ${du([p,k,n])} aria-pressed="${tapa(k,n)}">${n}</button>`:`<span class="${cl}">${n}</span>`}).join('')}</div></div>`}).join('')}
        ${jug?`<div class="bcan">${s.linea?bot('linea',s.lin?`Línea: ${s.lin.map(x=>u.nom[x]).join(' y ')}`:'¡Línea!',!!s.lin):''}${bot('bingo','¡Bingo!')}</div>`:''}</section>`};
    const queda=s.ver?`<strong>${s.ver.q==='bingo'?'¡Bingo!':'¡Línea!'}</strong>`:`<div class="bult">${s.bol.slice(-6,-1).reverse().map(n=>bola(n)).join('')}</div>`;
    return `<div class="bin"><div class="bizq ${filas>2?'lado':''}"><div class="bsale"><div>${ult?bola(ult,s.ver||over||s.man&&s.fase==='espera'?'':'nueva'):`<svg class="bol" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="47" fill="url(#gD)" stroke="url(#gM)" stroke-width="3"/><g transform="translate(50 56) scale(1.600)" fill="url(#gT)">${CORONA}</g></svg>`}<div class="bdat">${ult?queda:''}<span>${ult?`Bola ${s.bol.length} de 90`:'La primera bola está al salir'}</span></div></div></div>
      <div class="bcs" style="--gc:${gc};--fi:${filas};--bo:${jug?Math.ceil(ven.length/gc):0}">${ven.map(grupo).join('')}</div></div>
      <div class="btab" role="img" aria-label="Han salido: ${s.bol.join(', ')||'ninguna'}">${rango(90).map(i=>`<span class="${sale(i+1)?'ya':''} ${ult===i+1?'ult':''}" style="--t:${TONO[col(i+1)]}">${i+1}</span>`).join('')}</div></div>`},
  _:{carton,bola,tiene,cumple,col}
};
}
