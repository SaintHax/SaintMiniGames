/* Brisca con baraja española de 40. Una carta es un número del 0 al 39: palo = i/10, figura = i%10. */
{
const NUM=[1,2,3,4,5,6,7,10,11,12],PALO=['oros','copas','espadas','bastos'],COL=['#ffb61f','#ff3b5c','#2f8bff','#1fd18a'];
const VALE={1:11,3:10,12:4,11:3,10:2},ORDEN=[2,4,5,6,7,10,11,12,3,1];
const palo=i=>i/10|0,num=i=>NUM[i%10],vale=i=>VALE[num(i)]||0,fuerza=i=>ORDEN.indexOf(num(i));
const nom=i=>`${({1:'as',10:'sota',11:'caballo',12:'rey'})[num(i)]||num(i)} de ${PALO[palo(i)]}`;
/* ¿gana a a b, que va ganando? */
const gana=(a,b,t)=>palo(a)===palo(b)?fuerza(a)>fuerza(b):palo(a)===t;
const mejor=(m,t)=>m.reduce((x,y)=>gana(y.x,x.x,t)?y:x);
const lado=(s,p)=>s.eq?p%2:p,lados=s=>s.eq?2:s.n;
function reparte(s){const m=baraja(rango(40).filter(i=>s.n!==3||i!==11));s.man=rango(s.n).map(()=>m.splice(0,3));s.mazo=m;s.tri=m[0];s.pal=palo(s.tri);s.mesa=[];s.baz=Array(s.n).fill(0);s.pts=Array(lados(s)).fill(0);s.vis=[];s.fase='j'} // se roba por el final: la muestra es la última
/* El 7 de triunfo se cambia por una figura, el as o el tres; el 2, por cualquier otra */
const cambio=(s,p)=>{if(!s.camb||!s.mazo.length||s.auto||!rango(s.n).some(q=>s.baz[q]&&lado(s,q)===lado(s,p)))return null;const k=s.pal*10,siete=k+6,dos=k+1,alta=VALE[num(s.tri)];
  return alta&&s.man[p].includes(siete)?siete:!alta&&s.tri!==dos&&s.man[p].includes(dos)?dos:null};

/* ---------- Dibujo de las cartas ---------- */
const ICO=[
  c=>`<circle r="10" fill="url(#${tinte(c)})" stroke="#fff6cf" stroke-width="1"/><circle r="6.800" fill="none" stroke="#7a3c00" stroke-width="1.100"/><path d="M0-4.800L1.400-1.500 4.800-1.400 2.200.9 3 4.300 0 2.500-3 4.300-2.200.9-4.800-1.400-1.400-1.500z" fill="#7a3c00"/>`,
  c=>`<path d="M-8-10H8C8-2 5 2 1.800 3V6.500C4 7 6 8 6 10H-6C-6 8-4 7-1.800 6.500V3C-5 2-8-2-8-10z" fill="url(#${tinte(c)})" stroke="#ffd9e0" stroke-width="1" stroke-linejoin="round"/><path d="M-7.500-6.500H7.500" stroke="#ffe9a8" stroke-width="1.800"/><path d="M-5-3.500C-4-.5-2.500.8-1 1.300" fill="none" stroke="#fff" stroke-width="1" opacity=".6" stroke-linecap="round"/>`,
  c=>`<path d="M0-12L2.200-9V4H-2.200V-9z" fill="url(#gS)" stroke="${c}" stroke-width=".8" stroke-linejoin="round"/><path d="M0-9V3" stroke="${c}" stroke-width=".8"/><path d="M-6 4.500H6" stroke="url(#${tinte(c)})" stroke-width="3" stroke-linecap="round"/><path d="M-6 4.600H6.100" stroke="${c}" stroke-width="2.600" stroke-linecap="round"/><path d="M0 6V10" stroke="#cfe0ff" stroke-width="2.600"/><circle cy="11" r="1.900" fill="#ffd76a"/>`,
  c=>`<g transform="rotate(28)"><path d="M-2 12C-3 4-6.500-2-5-8-4-12 4-12 5-8 6.500-2 3 4 2 12z" fill="url(#${tinte(c)})" stroke="#d8ffe9" stroke-width=".9" stroke-linejoin="round"/><path d="M-5-3L-8-5M5.200-5L8-8M4 2L6.500 1" stroke="${c}" stroke-width="2.600" stroke-linecap="round"/><path d="M-1.500-7C-2.500-3 0 1-.5 7" fill="none" stroke="#06382c" stroke-width="1.100" stroke-linecap="round" opacity=".7"/></g>`];
const SITIOS={1:[[0,0,2]],2:[[0,-19,1.25],[0,19,1.25]],3:[[0,-25,.9],[0,0,.9],[0,25,.9]],4:[[-11,-19,1],[11,-19,1],[-11,19,1],[11,19,1]],5:[[-11,-22,.95],[11,-22,.95],[0,0,.95],[-11,22,.95],[11,22,.95]],6:[[-11,-24,.9],[11,-24,.9],[-11,0,.9],[11,0,.9],[-11,24,.9],[11,24,.9]],7:[[-11,-26,.74],[11,-26,.74],[-11,2,.74],[11,2,.74],[0,-12,.74],[-11,27,.74],[11,27,.74]]};
const PIEL='#f0c79d',TINTA='#0b0a12';
function figura(n,c){
  const u=`url(#${tinte(c)})`,cara=(y,r=8)=>`<path d="M${-r} ${y-4}V${y+2}C${-r} ${y+9} ${r} ${y+9} ${r} ${y+2}V${y-4}z" fill="${PIEL}" stroke="${TINTA}" stroke-width="1"/><circle cx="-3" cy="${y}" r="1" fill="${TINTA}"/><circle cx="3" cy="${y}" r="1" fill="${TINTA}"/><path d="M-2 ${y+4}Q0 ${y+5} 2 ${y+4}" fill="none" stroke="${TINTA}" stroke-width=".9" stroke-linecap="round"/>`;
  if(n===12)return `<path d="M-19 30C-19 10-11 3 0 3S19 10 19 30z" fill="${u}" stroke="${TINTA}" stroke-width="1.200"/><path d="M-5 4L0 30 5 4z" fill="#fff" opacity=".85"/><path d="M-10 5Q0 13 10 5" fill="none" stroke="#ffe08a" stroke-width="2.800"/>${cara(-7,8.5)}<path d="M-8.500-6C-9 8-4 12 0 12S9 8 8.500-6C6-1 4-.5 2.500.5H-2.500C-4-.5-6-1-8.500-6z" fill="#e9ecff" stroke="${TINTA}" stroke-width=".9"/><path d="M-2 4Q0 5.500 2 4" fill="none" stroke="${TINTA}" stroke-width="1" stroke-linecap="round"/><path d="M-11-10L-13-24-6-17 0-27 6-17 13-24 11-10z" fill="url(#gO)" stroke="${TINTA}" stroke-width="1.100" stroke-linejoin="round"/><circle cy="-15" r="2" fill="${c}"/>`;
  if(n===11)return `<path d="M-17 30C-16 14-9 8-9-2L-15 4C-19 6-22 2-20-2L-11-17C-9-21-5-23-1-23L1-29 5-23C15-20 20-6 18 30z" fill="${u}" stroke="${TINTA}" stroke-width="1.200" stroke-linejoin="round"/><path d="M5-22C15-17 15 4 14 28" fill="none" stroke="#fff" stroke-width="3.400" stroke-dasharray="4 2.500" opacity=".75"/><circle cx="-5" cy="-13" r="1.900" fill="${TINTA}"/><circle cx="-17" cy="-1" r="1" fill="${TINTA}"/><path d="M-13-13L-1-3M-1-3L8-17M-1-3L4 12" fill="none" stroke="#ffe08a" stroke-width="2" stroke-linejoin="round"/><circle cx="-1" cy="-3" r="2" fill="#fff"/>`;
  return `<path d="M-17 30C-17 12-10 4 0 4S17 12 17 30z" fill="${u}" stroke="${TINTA}" stroke-width="1.200"/><path d="M-9 6L0 15 9 6" fill="#fff" stroke="${TINTA}" stroke-width=".9"/><path d="M0 16V30" stroke="${TINTA}" stroke-width="1.100" opacity=".6"/><path d="M-10-10C-12 2-10 6-8 7L8 7C10 6 12 2 10-10z" fill="#5b3320"/>${cara(-4)}<path d="M-13-9C-15-21 1-25 12-17 15-14 13-10 10-10z" fill="${u}" stroke="${TINTA}" stroke-width="1.100"/><path d="M8-17C10-26 17-28 20-25 17-22 14-18 9-15z" fill="#fff" stroke="${TINTA}" stroke-width=".8"/>`}
/* Las rayas cortadas del marco son la «pinta»: ninguna en oros, una en copas, dos en espadas y tres en bastos */
const pinta=k=>{const f=y=>{let d='',x=8;const cor=[[],[30],[23,37],[18,30,42]][k];for(const c of cor){d+=`M${x} ${y}H${c-2.200}`;x=c+2.200}return d+`M${x} ${y}H52`};return f(5)+f(85)+'M5 8V82M55 8V82'};
function carta(i,cls=''){
  if(i==null||i<0)return `<svg class="carta ${cls}" viewBox="0 0 60 90" aria-hidden="true"><rect x="1" y="1" width="58" height="88" rx="8" fill="url(#gN)" stroke="url(#gT)" stroke-width="2"/><rect x="6" y="6" width="48" height="78" rx="5" fill="none" stroke="#fff" stroke-width=".7" opacity=".25"/><g transform="translate(30 47)" fill="url(#gT)">${CORONA}</g></svg>`;
  const k=palo(i),n=num(i),c=COL[k],g=(x,y,e,r='')=>`<g transform="translate(${x} ${y}) ${r} scale(${e})">${ICO[k](c)}</g>`;
  const cen=n<8?SITIOS[n].map(([x,y,e])=>g(x,y,e)).join(''):`<g transform="translate(0 3) scale(${n===10?-.92:.92} .92)">${figura(n,c)}</g>${g(17,-28,.6)}${g(-17,28,.6,'rotate(180)')}`;
  const esq=`<text x="${n>9?10:9}" y="18" text-anchor="middle" font-size="${n>9?10.5:13}" font-weight="900" letter-spacing="-.5" fill="${mezcla(c,'#ffffff',.35)}" font-family="Segoe UI,system-ui,sans-serif">${n}</text>`;
  return `<svg class="carta ${cls}" viewBox="0 0 60 90" aria-hidden="true"><rect width="60" height="90" rx="9" fill="#0f0e19"/><rect x="1.500" y="1.500" width="57" height="87" rx="7.500" fill="${mezcla(c,'#100f22',.84)}" stroke="${c}" stroke-opacity=".55"/><path d="${pinta(k)}" fill="none" stroke="${c}" stroke-width="1.300" stroke-linecap="round"/><g transform="translate(${n<8&&n>1?31:30} 45) ${n<8&&n>1?'scale(.93)':''}">${cen}</g>${[0,180].map(a=>`<g transform="rotate(${a} 30 45)"><rect x="3.800" y="6.800" width="${n>9?13.500:10.500}" height="13" fill="${mezcla(c,'#100f22',.84)}"/>${esq}</g>`).join('')}</svg>`}

/* ---------- CPU ---------- */
/* últimas cartas, con dos jugadores: ya se sabe lo que tiene el otro, así que se mira hasta el final */
function remata(a,b,m,t){ // a juega; m: carta en la mesa o null. Devuelve [puntos de a menos puntos de b, carta]
  if(!a.length)return [0,null];let r=[-999,null];
  for(const c of a){const q=a.filter(x=>x!==c);let v;
    if(m===null)v=-remata(b,q,c,t)[0];
    else{const p=vale(c)+vale(m);v=gana(c,m,t)?p+remata(q,b,null,t)[0]:-p-remata(b,q,null,t)[0]}
    if(v>r[0])r=[v,c]}
  return r}
let oido='';
JUEGOS.brisca={nombre:'Brisca',min:2,max:4,
  ops:[{k:'meta',t:'Partida',v:[[1,'Una mano'],[2,'Mejor de 3'],[3,'Mejor de 5']],d:1},{k:'eq',t:'Con cuatro jugadores',v:[[1,'Por parejas'],[0,'Cada uno por su cuenta']],d:1},{k:'camb',t:'Cambiar el triunfo',v:[[1,'Con el 7 y el 2'],[0,'No']],d:1}],
  reglas:['Cada uno recibe 3 cartas. La carta vuelta junto al mazo marca el palo de triunfo.','Por turnos, cada jugador echa una carta. No hace falta seguir el palo ni ganar la baza.','Gana la baza el triunfo más alto. Si no hay triunfos, la carta más alta del palo de salida.','Quien gana la baza roba primero, después los demás, y sale en la siguiente.','<b>Valor de las cartas:</b> as 11, tres 10, rey 4, caballo 3 y sota 2. Las demás no puntúan, y mandan en este orden: as, tres, rey, caballo, sota, 7, 6, 5, 4 y 2.','Hay 120 puntos. Gana la mano quien sume más; con dos jugadores o por parejas, hacen falta más de 60.','<b>Cambiar el triunfo:</b> si has ganado alguna baza, en tu turno puedes cambiar el 7 de triunfo por la carta vuelta si es as, tres o figura, y el 2 si es otra menor.','<b>Por parejas:</b> juegas con quien se sienta enfrente. Cuando se acaba el mazo, los dos veis las cartas del otro.','Con tres jugadores se quita un 2.'],
  oculto:s=>s.fase==='j'&&!s.over,
  crea(n,o,ini){const s={n,meta:o.meta,eq:n===4&&!!o.eq,camb:o.camb,jue:[],ini:ini%n,t:ini%n,k:0};s.jue=Array(lados(s)).fill(0);reparte(s);return s},
  turnos:s=>s.fase==='fin'?[]:[s.t],
  jugadas(s,p){const c=cambio(s,p);return [...s.man[p].map(x=>({x})),...(c!==null?[{k:'cambia'}]:[])]},
  aplica(s,p,m){s.k++;
    if(m.k){const c=cambio(s,p),h=s.man[p];s.msg=`{${p}} cambia el ${nom(c)} por el ${nom(s.tri)}`;h[h.indexOf(c)]=s.tri;s.tri=s.mazo[0]=c;s.son='c';return}
    s.msg='';s.son='';s.man[p]=s.man[p].filter(x=>x!==m.x);s.mesa.push({p,x:m.x});s.vis.push(m.x);
    if(s.mesa.length<s.n){s.t=(p+1)%s.n;return}
    const g=mejor(s.mesa,s.pal).p,v=suma(s.mesa.map(y=>vale(y.x)));s.gb=g;s.msg=`{${g}} gana la baza: ${v} ${v===1?'punto':'puntos'}`;s.auto=1700},
  tic(s){delete s.auto;s.k++;s.son='';
    if(s.fase==='fin'){s.ini=(s.ini+1)%s.n;s.t=s.ini;s.msg='';reparte(s);return}
    const g=s.gb;s.pts[lado(s,g)]+=suma(s.mesa.map(y=>vale(y.x)));s.baz[g]++;s.ulb=s.mesa;s.mesa=[];delete s.gb;s.msg='';s.t=g;
    for(let i=0;i<s.n&&s.mazo.length;i++)s.man[(g+i)%s.n].push(s.mazo.pop());
    if(s.man.some(h=>h.length))return;
    const mx=maximos(s.pts),quien=l=>rango(s.n).filter(p=>lado(s,p)===l),t=s.pts.join(' a ');s.fase='fin';
    if(mx.length>1)s.msg=`Empate a ${s.pts[mx[0]]} puntos`;else{s.jue[mx[0]]++;s.msg=`${quien(mx[0]).map(p=>`{${p}}`).join(' y ')} ${s.eq?'ganan':'gana'} la mano con ${s.pts[mx[0]]} puntos`}
    if(s.meta===1)s.over={g:mx.length===lados(s)?[]:mx.flatMap(quien)};else if(mx.length===1&&s.jue[mx[0]]>=s.meta){s.over={g:quien(mx[0])}}else s.auto=5200},
  vista(s,p,ia){if(s.fase==='j'){s.man=s.man.map((h,q)=>q===p||s.eq&&p>=0&&!s.mazo.length&&lado(s,p)===lado(s,q)?h:h.map(()=>-1));s.nm=s.mazo.length;s.mazo=s.mazo.length?[s.tri]:[];s.pts=s.pts.map(()=>0)}if(!ia)s.vis=[];return s},
  ia(s,p,nv){const h=s.man[p],c=cambio(s,p);if(c!==null&&nv)return {k:'cambia'};
    if(nv===0&&azar(2))return {x:elige(h)};const t=s.pal,m=s.mesa,ult=m.length===s.n-1,faltan=s.n-1-m.length;
    const no=rango(40).filter(i=>!(s.n===3&&i===11)&&!s.vis.includes(i)&&!h.includes(i)&&!(s.mazo.length&&i===s.tri));
    if(nv===2&&s.n===2&&!s.mazo.length)return {x:remata(h,no,m.length?m[0].x:null,t)[1]};
    const caro=x=>palo(x)===t?2.500+fuerza(x)*.55+(vale(x)>9?4:0):0,pu=suma(m.map(y=>vale(y.x))),w=m.length?mejor(m,t):null,am=w&&lado(s,w.p)===lado(s,p);
    /* probabilidad de que nadie de los que quedan la supere */
    const dura=x=>{if(!faltan)return 1;const k=no.filter(y=>gana(y,x,t)).length/Math.max(1,no.length);return nv===2?(1-k)**(faltan*2.2):palo(x)===t?.75:fuerza(x)>6?.5:.3};
    const v=x=>{if(!w)return (dura(x)*2-1)*vale(x)*.9-caro(x)-fuerza(x)*.05;
      if(gana(x,w.x,t)){const d=dura(x);return am&&ult?vale(x)*.3-caro(x):d*(pu+vale(x))-(1-d)*(pu*.3+vale(x))-caro(x)}
      const d=dura(w.x);return (am?d*vale(x)-(1-d)*vale(x):-vale(x))-caro(x)*1.100-fuerza(x)*.05};
    return {x:elige(mejores(h,x=>v(x)+(nv===1?Math.random()*1.500:0)))}},
  info(s,p){const b=s.baz[p],l=lado(s,p),j=s.meta>1&&s.jue[l]?`${s.jue[l]} ${s.jue[l]===1?'mano':'manos'}`:'';return [s.eq?`Pareja ${l+1}`:'',s.fase==='fin'?`${s.pts[l]} puntos`:`${b} ${b===1?'baza':'bazas'}`,j].filter(Boolean).join(' · ')},
  son(s,toca){const k=M.num+'|'+s.k;if(k===oido)return [];oido=k;const n=[[1900,0,.05,500,'ruido',1.3],[190,.02,.06,110]];
    return s.son==='c'?[...n,[620,.1,.08],[930,.2,.12]]:s.gb!==undefined?[...n,[520,.35,.09],[780,.45,.14]]:toca?[...n,[520,.14,.08],[700,.23,.1]]:n},
  ui(){},
  pinta(s,yo,u){
    const mia=yo>=0?s.man[yo].slice().sort((a,b)=>a-b):[],ok=u.puede&&!s.auto,nm=s.nm??s.mazo.length,c=ok?cambio(s,yo):null,sale=s.mesa.length?s.mesa[0].p:s.t,par=s.eq&&yo>=0&&s.fase==='j'&&!nm?(yo+2)%4:-1;
    if(s.fase==='fin')return `<div class="bri fin3"><div class="brf">${rango(lados(s)).map(l=>`<div class="${s.pts[l]===Math.max(...s.pts)?'mas':''}"><b>${rango(s.n).filter(p=>lado(s,p)===l).map(p=>`<span style="color:${u.col[p]}">${u.nom[p]}</span>`).join(' y ')}</b><strong>${s.pts[l]}</strong><u><i style="width:${s.pts[l]/1.200}%"></i></u></div>`).join('')}</div></div>`;
    return `<div class="bri"><div class="brm" style="--cu:${COL[s.pal]}"><div class="brt ${nm?'':'sin'}">${nm?`${carta(s.tri,'vta')}${nm>1?carta(null,'mz'):''}`:`<svg viewBox="-16 -16 32 32" aria-hidden="true">${ICO[s.pal](COL[s.pal])}</svg>`}<p><b>${nm?`${nm} ${nm===1?'carta':'cartas'}`:'Sin mazo'}</b><span>Triunfo: ${PALO[s.pal]}</span></p></div>
      <div class="brj n${s.n}">${rango(s.n).map(i=>{const p=(sale+i)%s.n,y=s.mesa.find(z=>z.p===p);return `<div class="${s.gb===p?'gb':''}" style="--c:${u.col[p]}">${y?`<div data-f="b${y.x}">${carta(y.x)}</div>`:'<div class="hue"></div>'}<span>${u.nom[p]}</span></div>`}).join('')}</div></div>
      ${yo>=0?`<div class="brb">${par>=0?`<div class="brp"><span>Cartas de ${u.nom[par]}</span><div>${s.man[par].map(x=>carta(x)).join('')}</div></div>`:''}<div class="mano-u">${mia.map(x=>`<button class="${ok?'ok':''}" data-f="b${x}" ${ok?dm({x}):'disabled'} aria-label="${nom(x)}">${carta(x)}</button>`).join('')}</div>${c!==null?`<button class="bt" ${dm({k:'cambia'})}>Cambiar el ${num(c)} por el ${nom(s.tri)}</button>`:''}</div>`:''}</div>`},
  _:{carta,gana,vale,fuerza,palo,num,cambio,remata}
};
}
