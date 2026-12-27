{
/* ¿Quién es quién? Las caras se crean en cada partida: 24 personajes, todos distintos según las preguntas. */
const PIEL=[['#f6d0ae','#d79a74'],['#e6b088','#b97a54'],['#bd8058','#8a5436'],['#85553a','#573220']];
const PELO=[['#28243a','#575080'],['#6e4126','#a86d40'],['#e8b440','#ffe490'],['#c9471d','#ff8f4d'],['#c3c8dc','#ffffff']];
const OJO=['#7a4420','#1e8dff','#12b366'],FON=['#2f7dff','#9d6bff','#d02be0','#00b8d4','#12a594'];
const NOM=[['Marcos','Álvaro','Javier','Pablo','Hugo','Diego','Sergio','Rubén','Iván','Óscar','Jorge','Raúl','Adrián','Mario','Luis','Andrés','Carlos','Tomás','Víctor','Dani','Samuel','Bruno','Nico','Alberto','Fran','Gonzalo','Rafa','Simón','Pedro','Ángel','Emilio','Julio','Martín','Jaime','Félix','Ramón'],
  ['Lucía','Marta','Elena','Sara','Carmen','Paula','Laura','Irene','Alba','Noa','Julia','Claudia','Nuria','Rosa','Silvia','Eva','Ana','Clara','Inés','Marina','Sofía','Raquel','Olga','Lola','Vera','Celia','Aitana','Pilar','Blanca','Rocío','Teresa','Diana','Alicia','Emma','Gloria','Sonia']];
/* Personaje: n nombre, g mujer, p color de pelo (-1 = calvo), l corto/largo/rizado/calvo, o ojos, y rasgos sueltos */
const PREG=[['Pelo','Negro','¿Tiene el pelo negro?',c=>c.p===0],['Pelo','Castaño','¿Tiene el pelo castaño?',c=>c.p===1],['Pelo','Rubio','¿Tiene el pelo rubio?',c=>c.p===2],['Pelo','Pelirrojo','¿Tiene el pelo pelirrojo?',c=>c.p===3],['Pelo','Canoso','¿Tiene el pelo canoso?',c=>c.p===4],['Pelo','Largo','¿Tiene el pelo largo?',c=>c.l===1],['Pelo','Rizado','¿Tiene el pelo rizado?',c=>c.l===2],['Pelo','Calvo','¿Es calvo?',c=>c.l===3],
  ['Ojos','Marrones','¿Tiene los ojos marrones?',c=>c.o===0],['Ojos','Azules','¿Tiene los ojos azules?',c=>c.o===1],['Ojos','Verdes','¿Tiene los ojos verdes?',c=>c.o===2],
  ['Cara','Mujer','¿Es una mujer?',c=>!!c.g],['Cara','Barba','¿Tiene barba?',c=>!!c.ba],['Cara','Bigote','¿Tiene bigote?',c=>!!c.bi],['Cara','Pecas','¿Tiene pecas?',c=>!!c.pe],
  ['Lleva','Gafas','¿Lleva gafas?',c=>!!c.ga],['Lleva','Gorro','¿Lleva gorro?',c=>!!c.go],['Lleva','Pendientes','¿Lleva pendientes?',c=>!!c.an]];
const resp=(c,k)=>PREG[k][3](c),firma=c=>PREG.map(q=>+q[3](c)).join('');
function reparto(){
  for(;;){
    const g=baraja(rango(24).map(i=>i%2)),p=baraja(rango(24).map(i=>i%5)),o=baraja(rango(24).map(i=>i<10?0:i<17?1:2)),nom=NOM.map(l=>baraja(l.slice())),
      marca=(n,f=()=>true)=>{const v=baraja(rango(24).filter(i=>f(i))).slice(0,n);return i=>v.includes(i)?1:0};
    const calvo=marca(3,i=>!g[i]),largo=marca(9,i=>!calvo(i)&&(g[i]||i%4===0)),riz=marca(6,i=>!calvo(i)&&!largo(i)),ba=marca(5,i=>!g[i]),bi=marca(5,i=>!g[i]),ga=marca(8),go=marca(5,i=>!calvo(i)),an=marca(8),pe=marca(6);
    const c=rango(24).map(i=>({n:nom[g[i]][i],g:g[i],p:calvo(i)?-1:p[i],l:calvo(i)?3:largo(i)?1:riz(i)?2:0,o:o[i],ba:ba(i),bi:bi(i),ga:ga(i),go:go(i),an:an(i),pe:pe(i),t:p[i]===2||p[i]===3?azar(2):azar(4),f:azar(5)}));
    if(new Set(c.map(firma)).size===24&&PREG.every(q=>{const k=c.filter(q[3]).length;return k>1&&k<15}))return c}
}
const ap=(...d)=>d.join('');
function cara(c){
  const [P,S]=PIEL[c.t],calvo=c.l===3,[H,h]=calvo?['#3a2f3a','#6b5a66']:PELO[c.p],F=FON[c.f],pec=mezcla(S,'#5a2a14',.45),bo=c.g?'#c4325a':mezcla(S,'#7a2a30',.5),oro='#ffcf4a';
  const linea=(d,col,w,x='')=>`<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`,lleno=(d,col,x='')=>`<path d="${d}" fill="${col}" ${x}/>`;
  const rizos=(tam,lim)=>{let r='';for(let a=0;a<15;a++){const an=Math.PI*(1.17-a*1.34/14),x=40+Math.cos(an)*21.5,y=(c.g?35:33)-Math.sin(an)*(c.go?19:20.5);if(c.go&&y<28)continue;if(y>lim)continue;r+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${tam}" fill="${H}"/><path d="M${(x-tam*.55).toFixed(1)} ${(y-tam*.1).toFixed(1)}A${tam*.6} ${tam*.6} 0 0 1 ${(x+tam*.3).toFixed(1)} ${(y-tam*.55).toFixed(1)}" fill="none" stroke="${h}" stroke-width="1.3" stroke-linecap="round"/>`}return r};
  const ojo=x=>`<path d="M${x-6} 42Q${x} 35.8 ${x+6} 42Q${x} 47 ${x-6} 42z" fill="#fff"/><circle cx="${x}" cy="41.500" r="3.200" fill="${OJO[c.o]}"/><circle cx="${x}" cy="41.500" r="1.400" fill="#0b0a12"/><circle cx="${x-1}" cy="40.300" r=".9" fill="#fff"/>`+linea(`M${x-6.2} 42Q${x} 35.400 ${x+6.2} 42`,'#17131f',c.g?2.1:1.5)+(c.g?linea(x<40?`M${x-6} 41.800l-2-1.800`:`M${x+6} 41.800l2-1.800`,'#17131f',1.6):'');
  return `<svg viewBox="0 0 80 84" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="80" height="84" fill="url(#${tinte(F)})"/><rect width="80" height="84" fill="#0c0a1c" opacity=".38"/>`+
    (c.l===1?lleno('M16 38C9 2 71 2 64 38C64 54 71 64 69 84H11C9 64 16 54 16 38z',H)+linea('M17 44C17 58 14 66 14 78M63 44C63 58 66 66 66 78',h,1.4,'opacity=".6"'):'')+(c.l===2&&c.g?`<g>${rizos(8.5,60)}</g>`:'')+
    lleno('M4 86C5 73 20 71 31 68Q40 75 49 68C60 71 75 73 76 86z','#17142b')+lleno('M4 86C5 73 20 71 31 68L36 86z',F,'opacity=".55"')+linea('M31 68Q40 76 49 68','#ffffff',1.2,'opacity=".35"')+
    lleno('M32 56h16v13Q40 76 32 69z',S)+`<ellipse cx="20.500" cy="43" rx="3.600" ry="5.600" fill="${S}"/><ellipse cx="59.500" cy="43" rx="3.600" ry="5.600" fill="${S}"/>`+
    lleno(c.g?'M21 36C21 12 59 12 59 36C59 50 54 59 47 65.500C43 69 37 69 33 65.500C26 59 21 50 21 36z':'M21 36C21 12 59 12 59 36C59 50 57 58 51 64.500C46 69.500 34 69.500 29 64.500C23 58 21 50 21 36z',P)+
    lleno('M50 17C59 22 59 32 59 36C59 50 55 59 47 66C51 54 54 36 50 17z',S,'opacity=".45"')+
    (c.pe?[[25,49],[28.5,51.5],[31.5,48.8],[25.5,53.5],[32.5,53],[48.5,48.8],[51.5,51.5],[55,49],[54.5,53.5],[47.5,53]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.050" fill="${pec}"/>`).join(''):'')+
    (c.ba?lleno('M20.500 42C20 60 28 73 40 73C52 73 60 60 59.500 42C57.500 52 53 55 48.500 61.500C44 65.500 36 65.500 31.500 61.500C27 55 22.500 52 20.500 42z',H)+linea('M27 62C31 68 36 70 40 70',h,1.3,'opacity=".7"'):'')+
    ojo(31)+ojo(49)+linea(c.g?'M25 34.500Q31 31 37 33.800M43 33.800Q49 31 55 34.500':'M25 34.500Q31 31.500 37 34.200M43 34.200Q49 31.500 55 34.500',c.p===2||c.p===4?mezcla(H,'#3a2a20',.4):H,c.g?1.9:2.9)+
    linea('M40.500 43L37.600 51.200Q40 53.400 42.800 51.200',mezcla(S,'#3a1a14',.2),1.7)+
    (c.bi?lleno('M40 54.200C36 52 30.500 54.500 28.500 59.500C33.500 60 38 59 40 57C42 59 46.500 60 51.500 59.500C49.500 54.500 44 52 40 54.200z',H)+linea('M32 57C35 55 37 55 39 55.600',h,1,'opacity=".7"')+linea('M36.500 61.500Q40 63 43.500 61.500',bo,1.9):c.g?lleno('M33.500 58.500Q37 55.900 40 57.200Q43 55.900 46.500 58.500Q40 64 33.500 58.500z',bo)+linea('M34 58.500Q40 60 46 58.500','#5a1030',.8):linea('M34.500 59Q40 62 45.500 59',bo,2))+
    (c.l===0?(c.g?lleno('M18.500 47C12 10 30 6 43 8C62 7 66 22 61.500 47C59.500 38 58 29 51 21C43 28 31 30 24.500 28C21 34 20 40 18.500 47z',H)+linea('M24 24C30 25 40 22 46 15M55 19C59 25 60 31 60 37',h,1.5,'opacity=".75"'):lleno('M19 39C15 11 31 6 43 8C58 6 65 18 61 39C59 32 58 27 54 23C46 26.500 33 26 27 22C23 26 21 32 19 39z',H)+linea('M27 18C34 21 44 20 50 14M56 20C58 23 59 27 59.500 31',h,1.5,'opacity=".75"')):'')+
    (c.l===1?lleno('M18 46C13 10 31 7 40 9C49 7 67 10 62 46C60 34 54 26 40 17C26 26 20 34 18 46z',H)+linea('M36 13C27 18 22 25 20 34M44 13C53 18 58 25 60 34',h,1.5,'opacity=".75"'):'')+
    (c.l===2?(c.g?rizos(6.5,32):rizos(6.8,36)):'')+(calvo?linea('M29 20Q34 16 41 16','#fff',2.2,'opacity=".5"'):'')+
    (c.go?lleno('M17.500 31C15 -1 65 -1 62.500 31z',`url(#${tinte(c.f===2?'#00e5ff':'#ff2bd6')})`)+`<rect x="14.500" y="25" width="51" height="9" rx="4.500" fill="${mezcla(c.f===2?'#2456ff':'#7b1fff','#0b0a12',.25)}" stroke="#fff" stroke-opacity=".35"/>`+linea('M24 27v5M32 27v5M40 27v5M48 27v5M56 27v5','#fff',1.2,'opacity=".3"'):'')+
    (c.ga?['#0d0b16','#ffd76a'].map((k,i)=>`<g fill="${i?'#bff4ff':'none'}" fill-opacity=".14" stroke="${k}" stroke-width="${i?1.7:3.4}"><rect x="22.800" y="35" width="15.400" height="13" rx="5"/><rect x="41.800" y="35" width="15.400" height="13" rx="5"/><path d="M38.200 40.500Q40 39 41.800 40.500M22.800 39.500L19.500 38.500M57.200 39.500L60.500 38.500" fill="none"/></g>`).join(''):'')+
    (c.an?[18.5,61.5].map(x=>`<circle cx="${x}" cy="54" r="4" fill="none" stroke="#0d0b16" stroke-width="3.200"/><circle cx="${x}" cy="54" r="4" fill="none" stroke="${oro}" stroke-width="1.900"/><circle cx="${x}" cy="49.500" r="1.500" fill="#fff"/>`).join(''):'')+
    `<rect width="80" height="84" fill="url(#gQ)"/></svg>`}
const rasgos=c=>{const l=[c.l===3?'Calvo':`Pelo ${['negro','castaño','rubio','pelirrojo','canoso'][c.p]}, ${['corto','largo','rizado'][c.l]}`,`Ojos ${['marrones','azules','verdes'][c.o]}`],x=[c.ba&&'barba',c.bi&&'bigote',c.pe&&'pecas',c.ga&&'gafas',c.go&&'gorro',c.an&&'pendientes'].filter(Boolean);if(x.length)l.push(x[0][0].toUpperCase()+x.join(', ').slice(1));return l.join('. ')+'.'};
const cand=(s,p)=>rango(24).filter(i=>!s.no[p].includes(i)&&s.h[p].every(([k,r])=>resp(s.c[i],k)===r)); // los que siguen siendo posibles para p
const libres=(s,p)=>rango(PREG.length).filter(k=>!s.h[p].some(x=>x[0]===k));
JUEGOS.quien={nombre:'¿Quién es quién?',min:2,max:2,
  ops:[{k:'fallo',t:'Si fallas al adivinar',v:[[0,'Pierdes la partida'],[1,'Pierdes el turno']],d:0},{k:'man',t:'Bajar personajes',v:[[0,'Automático'],[1,'A mano']],d:0}],
  reglas:['Cada uno tiene un personaje secreto entre los mismos 24. Gana quien adivine antes el del rival.','<b>En tu turno:</b> haz una pregunta de sí o no. El juego contesta por tu rival, así que la respuesta siempre es verdad. Después le toca al otro.','<b>Adivinar:</b> en lugar de preguntar, toca un personaje y pulsa Adivinar. Si aciertas, ganas. Si fallas, gana tu rival, salvo que hayáis elegido perder solo el turno.','<b>Bajar personajes:</b> los que ya no pueden ser se bajan solos. Si elegís hacerlo a mano, tócalos tú tras cada respuesta y pulsa Listo.','A quien es calvo no se le cuenta color de pelo, aunque tenga barba o bigote.','Las caras cambian en cada partida.'],
  crea(n,o,ini){const a=azar(24);let b;do b=azar(24);while(b===a);return {c:reparto(),sec:[a,b],baj:[[],[]],no:[[],[]],h:[[],[]],t:ini%2,fase:'juega',fallo:o.fallo,man:o.man,msg:`Empieza {${ini%2}}`}},
  turnos:s=>[s.t],oculto:()=>true,
  jugadas:(s,p)=>s.fase==='baja'?[{b:s.baj[p]}]:[...libres(s,p).map(q=>({q})),...rango(24).map(r=>({r}))],
  vale:(s,p,m)=>!m?false:s.fase==='baja'?Array.isArray(m.b)&&m.b.length<=24&&m.b.every(i=>Number.isInteger(i)&&i>=0&&i<24)&&new Set(m.b).size===m.b.length:m.q!==undefined?libres(s,p).includes(m.q):Number.isInteger(m.r)&&m.r>=0&&m.r<24,
  aplica(s,p,m){
    const x=1-p;if(s.fase==='baja'){s.baj[p]=m.b;s.fase='juega';s.t=x;return}
    if(m.q!==undefined){const r=resp(s.c[s.sec[x]],m.q);s.h[p].push([m.q,r]);s.msg=`{${p}}: ${PREG[m.q][2]} ${r?'Sí':'No'}`;
      if(s.man){s.fase='baja';return}const l=cand(s,p);s.baj[p]=rango(24).filter(i=>!l.includes(i));s.t=x;return}
    const n=s.c[m.r].n;if(m.r===s.sec[x]){s.msg=`{${p}} adivina que era ${n}`;s.over={g:[p]};return}
    if(!s.fallo){s.msg=`{${p}} dice ${n} y falla. Era ${s.c[s.sec[x]].n}`;s.over={g:[x]};return}
    s.msg=`{${p}} dice ${n} y falla`;s.no[p].push(m.r);if(!s.baj[p].includes(m.r))s.baj[p].push(m.r);s.t=x},
  vista(s,p){if(!s.over)s.sec=s.sec.map((x,i)=>i===p?x:null);return s},
  ia(s,p,nv){
    const l=cand(s,p);if(s.fase==='baja')return {b:rango(24).filter(i=>!l.includes(i))};
    if(l.length===1)return {r:l[0]};const riv=cand(s,1-p).length;
    if(l.length<=(s.fallo?2:0)||nv===2&&riv===1&&l.length<=3)return {r:elige(l)};
    const u=libres(s,p).map(k=>[k,l.filter(i=>resp(s.c[i],k)).length]).filter(x=>x[1]&&x[1]<l.length);
    return {q:nv===0?elige(u)[0]:mejores(nv===1&&azar(3)===0?baraja(u.slice()).slice(0,4):u,x=>-Math.abs(x[1]-l.length/2)).map(x=>x[0])[0]}},
  info:(s,p)=>{const n=24-s.baj[p].length;return n===1?'Le queda 1 posible':`Le quedan ${n} posibles`},
  ui(u,v,s,p){
    if(v==='listo'){const b=u.cam||s.baj[p];u.cam=null;return {b}}
    if(s.fase==='baja'&&u.puede){const b=(u.cam||s.baj[p]).slice(),i=b.indexOf(v);i<0?b.push(v):b.splice(i,1);u.cam=b;return}
    u.sel=u.sel===v?null:v},
  pinta(s,yo,u){
    const p=yo>=0?yo:s.t,over=!!s.over,baja=s.fase==='baja'&&!over,baj=u.puede&&baja&&u.cam||s.baj[p],mio=s.sec[p],sel=!baja&&!over&&u.sel!=null?u.sel:null,h=Object.fromEntries(s.h[p]);
    const ficha=(i,t)=>`<div class="qsec">${cara(s.c[i])}<div><span>${t}</span><b>${s.c[i].n}</b><p>${rasgos(s.c[i])}</p></div></div>`;
    return `<div class="qeq"><div class="qtab">${s.c.map((c,i)=>`<button class="per ${baj.includes(i)?'baj':''} ${sel===i?'sel':''} ${over&&s.sec.includes(i)?'era':''}" ${over?'disabled':du(i)} aria-pressed="${sel===i}" aria-label="${c.n}. ${rasgos(c)}${baj.includes(i)?' Descartado.':''}">${cara(c)}<b>${c.n}</b></button>`).join('')}</div>
    <div class="qpan">${over?s.sec.map((x,i)=>ficha(x,`Personaje de ${u.nom[i]}`)).join(''):sel!==null?ficha(sel,'Elegido'):yo>=0&&mio!=null?ficha(mio,'Tu personaje'):''}
    ${over||yo<0?'':sel!==null?`<div class="qad"><button class="bt pri gr" ${u.puede?dm({r:sel}):'disabled'}>Adivinar: ${s.c[sel].n}</button><button class="bt" ${du(sel)}>Volver a las preguntas</button></div>`:
      baja&&u.puede?`<div class="qad"><p><b>${PREG[s.h[p][s.h[p].length-1][0]][2]} ${s.h[p][s.h[p].length-1][1]?'Sí':'No'}</b></p><p>Toca a quienes ya no pueden ser.</p><button class="bt pri gr" ${du('listo')}>Listo</button></div>`:
      ['Cara','Pelo','Ojos','Lleva'].map(gr=>`<div class="preg"><span>${gr}</span><div>${PREG.map((q,k)=>q[0]!==gr?'':h[k]!==undefined?`<span class="ya ${h[k]?'si':''}" aria-label="${q[2]} ${h[k]?'Sí':'No'}">${q[1]}: ${h[k]?'sí':'no'}</span>`:`<button ${u.puede?dm({q:k}):'disabled'} aria-label="${q[2]}">${q[1]}</button>`).join('')}</div></div>`).join('')}</div></div>`}
};
JUEGOS.quien._={cara,cand,resp,PREG,reparto,firma};
}
