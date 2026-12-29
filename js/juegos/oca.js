{
const OCA=[5,9,14,18,23,27,32,36,41,45,50,54,59,63];
const ESP={6:['Puente','#2f8bff'],12:['Puente','#2f8bff'],19:['Posada','#ff8a3d'],26:['Dados','#9d6bff'],31:['Pozo','#00c2d9'],42:['Laberinto','#2ee89a'],53:['Dados','#9d6bff'],52:['Cárcel','#9aa0c8'],58:['Calavera','#ff3b5c']};
/* Espiral de 9x7 = 63 casillas, desde abajo a la izquierda hacia el centro */
const XY=[null];{let x0=0,y0=0,x1=8,y1=6;while(XY.length<64){
  for(let x=x0;x<=x1;x++)XY.push([x,y1]);y1--;for(let y=y1;y>=y0;y--)XY.push([x1,y]);x1--;
  if(XY.length<64)for(let x=x1;x>=x0;x--)XY.push([x,y0]);y0++;if(XY.length<64)for(let y=y0;y<=y1;y++)XY.push([x0,y]);x0++}}
const A=12,DES=[[0,0],[-2.7,-.6],[2.7,-.6],[-2.7,2.8],[2.7,2.8],[0,1.2]];
function sitio(s,p,c){const [x,y]=XY[c],n=s.pos.filter((q,i)=>q===c&&i<p).length,solo=s.pos.filter(q=>q===c).length<2;const [a,b]=solo?[0,1]:DES[n+1]||DES[5];return [x*A+A/2+a,y*A+A/2+b+.6]}
const centro=c=>[XY[c][0]*A+A/2,XY[c][1]*A+A/2+1.6];
/* Escenas de las casillas especiales, 100x100 */
const DIB={
  Puente:'<path d="M0 74q12-8 25 0t25 0 25 0 25 0V100H0z" fill="#0b2f86"/><path d="M4 86q10-6 20 0M42 90q10-6 20 0M76 84q9-6 18 0" fill="none" stroke="#7fd0ff" stroke-width="3" stroke-linecap="round"/><path d="M4 50Q50 14 96 50V78H82Q80 56 62 56T44 78H56Q54 56 36 56 20 58 18 78H4z" fill="#8c5a3c"/><path d="M4 50Q50 14 96 50" fill="none" stroke="#ffd59a" stroke-width="7" stroke-linecap="round"/><path d="M12 45V29M31 35V18M50 32V14M69 35V18M88 45V29" stroke="#ffd59a" stroke-width="5" stroke-linecap="round"/><path d="M12 30Q50 1 88 30" fill="none" stroke="#fff1d0" stroke-width="4.500" stroke-linecap="round"/>',
  Posada:'<circle cx="78" cy="20" r="11" fill="#ffe9a8"/><circle cx="73" cy="16" r="10" fill="#8a2f2a"/><path d="M18 46H82V94H18z" fill="#ffcf8a"/><path d="M50 46H82V94H50z" fill="#e8a85c"/><path d="M8 50L50 16 92 50z" fill="#ff4f5e" stroke="#7a1030" stroke-width="3" stroke-linejoin="round"/><path d="M64 26V12h11v23" fill="#b0304a"/><path d="M41 94V71a9 9 0 0 1 18 0V94z" fill="#6a2b2b"/><circle cx="54" cy="83" r="2" fill="#ffd04a"/><rect x="24" y="58" width="12" height="13" rx="2" fill="#fff6c4" stroke="#8a4a20" stroke-width="2.500"/><rect x="65" y="58" width="12" height="13" rx="2" fill="#fff6c4" stroke="#8a4a20" stroke-width="2.500"/><circle cx="50" cy="38" r="5.500" fill="#fff6c4"/>',
  Dados:'<g transform="rotate(-12 34 40)"><rect x="8" y="19" width="50" height="50" rx="12" fill="#2a0f7a"/><rect x="8" y="13" width="50" height="50" rx="12" fill="#fff"/><g fill="#5a2be0"><circle cx="21" cy="26" r="5"/><circle cx="45" cy="26" r="5"/><circle cx="33" cy="38" r="5"/><circle cx="21" cy="50" r="5"/><circle cx="45" cy="50" r="5"/></g></g><g transform="rotate(14 68 68)"><rect x="46" y="51" width="44" height="44" rx="11" fill="#7a0f6a"/><rect x="46" y="45" width="44" height="44" rx="11" fill="#ff5fe0"/><g fill="#fff"><circle cx="58" cy="57" r="4.500"/><circle cx="68" cy="67" r="4.500"/><circle cx="78" cy="77" r="4.500"/></g></g>',
  Pozo:'<path d="M25 30V66M75 30V66" stroke="#a9693f" stroke-width="7"/><path d="M12 34L50 8 88 34z" fill="#ff8a3d" stroke="#7a3210" stroke-width="3" stroke-linejoin="round"/><path d="M25 42H75" stroke="#ffd59a" stroke-width="5"/><path d="M50 42V58" stroke="#fff1d0" stroke-width="2.500"/><path d="M41 55h18l-3 13H44z" fill="#d6dcf5"/><path d="M14 66V84Q50 104 86 84V66z" fill="#7f8bb8"/><path d="M14 75Q50 94 86 75M32 73V88M50 77V94M68 73V88" fill="none" stroke="#4a5488" stroke-width="3"/><ellipse cx="50" cy="66" rx="36" ry="9" fill="#b9c4ea"/><ellipse cx="50" cy="66" rx="27" ry="5.500" fill="#06405c"/><path d="M44 58h12l-2 8H46z" fill="#d6dcf5"/>',
  Laberinto:'<rect x="6" y="6" width="88" height="88" rx="12" fill="#063c40"/><g fill="none" stroke="#5dffc0" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M50 14H86V86H14V14H32"/><path d="M32 32H68V50M68 68H32V50M50 50V32"/></g><circle cx="50" cy="59" r="6" fill="#ffd04a"/>',
  'Cárcel':'<rect x="8" y="8" width="84" height="84" rx="9" fill="#5e6796"/><path d="M8 30H92M8 70H92M34 8V30M66 8V30M34 70V92M66 70V92M8 50H20M80 50H92" stroke="#3a4070" stroke-width="3.500"/><rect x="20" y="20" width="60" height="60" rx="7" fill="#0b0a20"/><circle cx="38" cy="50" r="4" fill="#fff"/><circle cx="60" cy="50" r="4" fill="#fff"/><g stroke="#dfe5ff" stroke-width="6"><path d="M31 20V80M50 20V80M69 20V80"/></g><rect x="20" y="20" width="60" height="60" rx="7" fill="none" stroke="#c3cbf2" stroke-width="5"/>',
  Calavera:'<path d="M16 72L84 94M84 72L16 94" stroke="#fff" stroke-width="9" stroke-linecap="round"/><path d="M16 44C16 2 84 2 84 44 84 56 78 62 71 66V78Q50 86 29 78V66C22 62 16 56 16 44z" fill="#fff"/><path d="M84 44C84 56 78 62 71 66V78Q62 82 50 82V13C70 13 84 23 84 44z" fill="#d9d4ee"/><ellipse cx="35" cy="44" rx="10.500" ry="12" fill="#3a0620"/><ellipse cx="65" cy="44" rx="10.500" ry="12" fill="#3a0620"/><circle cx="37" cy="46" r="3.500" fill="#ff3b5c"/><circle cx="63" cy="46" r="3.500" fill="#ff3b5c"/><path d="M50 54l-5 9h10z" fill="#3a0620"/><path d="M41 69V80M50 70V82M59 69V80" stroke="#3a0620" stroke-width="3"/>'};
/* El camino cambia de color a medida que avanza */
const RUTA=['#00c8f0','#2f7dff','#7a4bff','#d02be0','#ff3b8a'],tono=k=>{const q=(k-1)/62*4,i=Math.min(3,q|0);return mezcla(RUTA[i],RUTA[i+1],q-i)};
/* pierde: turnos que faltan; -1 = atrapado hasta que caiga otro */
function atrapa(s,p,c,v,txt){s.pierde[p]=v;s.msg=`{${p}} ${txt}`;
  if(v>0){s.msg+=` y pierde ${v} turnos`;return}
  const q=s.pos.findIndex((x,i)=>i!==p&&x===c&&s.pierde[i]<0);if(q>=0){s.pierde[q]=0;s.msg+=` y libera a {${q}}`}else s.msg+=' y espera a que caiga otro'}
function avanza(s){
  if(s.pierde.every(x=>x<0)){s.pierde.fill(0);s.msg+='. Todos atrapados: salen todos'}
  for(let k=0;k<200;k++){s.t=(s.t+1)%s.pos.length;if(!s.pierde[s.t])return;if(s.pierde[s.t]>0)s.pierde[s.t]--}}
JUEGOS.oca={nombre:'La oca',min:2,max:6,
  ops:[{k:'dados',t:'Dados',v:[[1,'Un dado'],[2,'Dos dados']],d:1},{k:'pozo',t:'Pozo',v:[[-1,'Hasta que caiga otro'],[2,'2 turnos'],[3,'3 turnos']],d:-1},{k:'carcel',t:'Cárcel',v:[[-1,'Hasta que caiga otro'],[2,'2 turnos'],[3,'3 turnos']],d:-1},{k:'posada',t:'Posada',v:[[1,'1 turno'],[2,'2 turnos']],d:1}],
  reglas:['Tira el dado y avanza. Gana quien caiga exactamente en la casilla <b>63</b>; si te pasas, rebotas.','<b>Oca:</b> saltas a la siguiente oca y tiras otra vez.','<b>Puente (6 y 12):</b> vas de uno a otro y tiras otra vez.','<b>Dados (26 y 53):</b> vas de unos a otros y tiras otra vez.','<b>Posada (19):</b> pierdes 1 o 2 turnos, según lo que elijáis.','<b>Pozo (31) y cárcel (52):</b> no te mueves hasta que caiga otro jugador, que se queda en tu lugar. También podéis elegir que se pierdan 2 o 3 turnos. Si todos quedáis atrapados, salís todos.','<b>Laberinto (42):</b> retrocedes a la 30. <b>Calavera (58):</b> vuelves a la 1.','<b>Con dos dados:</b> si en tu primera tirada sacas 3 y 6, vas a la 26; si sacas 4 y 5, a la 53. A partir de la 60 se tira uno solo.'],
  crea:(n,o,ini)=>({pos:Array(n).fill(1),pierde:Array(n).fill(0),t:ini%n,d:0,o:{dados:o.dados,pozo:o.pozo,carcel:o.carcel,posada:o.posada}}),
  turnos:s=>[s.t],jugadas:()=>['tira'],
  aplica(s,p){
    const de=s.pos[p],dos=s.o.dados===2&&de<60;s.d=1+azar(6);s.d2=dos?1+azar(6):0;const d=s.d+s.d2;s.qd=p;s.nt=(s.nt||0)+1;const cam=[sitio(s,p,de)];let c=de,dir=1,otra=false;
    for(let k=0;k<d;k++){if(c===63)dir=-1;c+=dir;cam.push(centro(c))}
    s.msg=dos?`{${p}} saca ${s.d} y ${s.d2}`:`{${p}} saca un ${d}`;if(dir<0)s.msg+=' y rebota';
    let f=c;
    if(c===63);
    else if(dos&&de===1&&d===9){f=s.d===3||s.d===6?26:53;s.msg+=` y va directo a la ${f}`}
    else if(OCA.includes(c)){f=OCA[OCA.indexOf(c)+1];otra=true;s.msg=`{${p}}: de oca a oca y tiro porque me toca`}
    else if(c===6||c===12){f=18-c;otra=true;s.msg=`{${p}}: de puente a puente y tiro porque me lleva la corriente`}
    else if(c===26||c===53){f=79-c;otra=true;s.msg=`{${p}}: de dado a dado y tiro porque me ha tocado`}
    else if(c===19){s.pierde[p]=s.o.posada;s.msg=`{${p}} descansa en la posada y pierde ${s.o.posada===1?'1 turno':s.o.posada+' turnos'}`}
    else if(c===31)atrapa(s,p,31,s.o.pozo,'cae al pozo')
    else if(c===52)atrapa(s,p,52,s.o.carcel,'va a la cárcel')
    else if(c===42){f=30;s.msg=`{${p}} se pierde en el laberinto y retrocede a la 30`}
    else if(c===58){f=1;s.msg=`{${p}} cae en la calavera y vuelve a empezar`}
    s.pos[p]=f;cam.push(sitio(s,p,f));mueveFx(s,'o'+p,cam);if(f!==c)s.fx.salto=1;
    if(f===63){s.over={g:[p]};return}
    if(!otra)avanza(s)},
  ia:()=>'tira',
  info:(s,p)=>`Casilla ${s.pos[p]}${s.pierde[p]<0?', atrapado':s.pierde[p]?`, pierde ${s.pierde[p]}`:''}`,
  pinta(s,yo,u){
    const cel=rango(63).map(i=>{const k=i+1,[x,y]=XY[k],e=ESP[k],o=OCA.includes(k)&&k<63,X=x*A+.9,Y=y*A+.7,m=k===63,c=m?'#ffb61f':e?e[1]:tono(k),ll=o||e||m;
      const osc=mezcla(c,'#0b0a20',.72),fon=m?'url(#gO)':o?`url(#oc${k})`:e?mezcla(c,'#0b0a20',.35):mezcla(c,'#100c2a',.58);
      const deg=o?`<linearGradient id="oc${k}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${mezcla(c,'#ffffff',.3)}"/><stop offset="1" stop-color="${mezcla(c,'#0b0a20',.15)}"/></linearGradient>`:'';
      const dib=o?`<g transform="translate(${X+1.1} ${Y+1.5}) scale(.083)">${GANSO}</g>`:m?`<g transform="translate(${X+1} ${Y+2.5}) scale(.076)">${GANSO}</g><g transform="translate(${X+3.7} ${Y+2}) scale(.09)" fill="#7a1fd0">${CORONA}</g>`:e?`<g transform="translate(${X+1.9} ${Y+1.9}) scale(.077)">${DIB[e[0]]}</g>`:'';
      const num=ll?`<rect x="${X-.35}" y="${Y-.35}" width="${k>9?4:3}" height="3" rx="1.500" fill="#0b0a20"/><text x="${X+(k>9?1.650:1.150)}" y="${Y+1.950}" font-size="2.300" text-anchor="middle" fill="#fff">${k}</text>`:`<text x="${X+5.100}" y="${Y+6.600}" font-size="4.300" text-anchor="middle" fill="${mezcla(c,'#ffffff',.62)}">${k}</text>`;
      return `<g>${deg}<rect x="${X}" y="${Y+.7}" width="10.200" height="10.200" rx="2.200" fill="${osc}"/><rect x="${X}" y="${Y}" width="10.200" height="10.200" rx="2.200" fill="${fon}" stroke="${mezcla(c,'#ffffff',ll?.45:.12)}" stroke-width="${ll?.35:.2}"/>${ll?'':`<path d="M${X+2} ${Y+.8}H${X+8.200}" stroke="#fff" stroke-width=".28" stroke-linecap="round" opacity=".28"/>`}${dib}${num}${e?`<title>${e[0]}</title>`:''}</g>`}).join('');
    /* cinta que une las casillas en orden */
    const cinta=rango(62).map(i=>{const [a,b]=XY[i+1],[c,d]=XY[i+2];return `<path d="M${a*A+6} ${b*A+6}L${c*A+6} ${d*A+6}" stroke="${mezcla(tono(i+1),'#0b0a20',.5)}" stroke-width="11.300" stroke-linecap="round"/>`}).join('');
    const estre=rango(40).map(i=>`<circle cx="${(i*37.700)%108}" cy="${(i*23.300)%84}" r="${.12+(i%3)*.08}" fill="#fff" opacity=".5"/>`).join('');
    const va=u.mueve>=0,cd=u.col[va?u.mueve:s.t],dds=`<div class="dados">${dado(va?s.d:0,cd)}${(va?s.d2:s.o.dados===2&&s.pos[s.t]<60)?dado(va?s.d2:0,cd):''}</div>`; // esperando, el dado es de quien va a tirar
    return `<div class="conDado"><svg class="tab oca" viewBox="-1.5 -1.5 111 87"><rect x="-1.2" y="-1.2" width="110.400" height="86.400" rx="4.500" fill="url(#gN)" stroke="url(#gT)" stroke-width=".6"/>${estre}${cinta}${cel}
    ${s.pos.map((c,p)=>{const [x,y]=sitio(s,p,c);return ficha('o'+p,x,y,u.col[p],2.7,p===(va?u.mueve:s.t)&&(va||!s.over)?'turno':'')}).join('')}</svg>
    <div class="zdado">${u.puede?`<button class="tirar" ${dm('tira')}>${dds}<span>${s.o.dados===2&&s.pos[s.t]<60?'Tirar los dados':'Tirar el dado'}</span></button>`:`<div class="tirar ${u.nuevoDado?'gira':''}">${dds}<span></span></div>`}</div></div>`}
};
JUEGOS.oca._=({XY,OCA});
}
