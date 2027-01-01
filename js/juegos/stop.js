/* Stop: una letra y una palabra de cada categoría. Mientras se escribe, nadie ve lo de los demás. */
{
const LETRAS=[...'ABCDEFGHIJLMNOPRSTV'];
const COLOR='azul amarillo añil ámbar blanco beige burdeos celeste cian carmesí dorado escarlata esmeralda fucsia granate gris índigo lila lavanda limón marrón morado magenta malva mostaza naranja negro ocre oro plateado púrpura rojo rosa salmón turquesa teja verde violeta vainilla hueso jade frambuesa';
const MARCA='Adidas Apple Audi Amazon BMW Balay Bic Bimbo Casio Citroën Carrefour Disney Danone Dior Ebay Emidio Ferrari Fanta Ford Google Gucci Garmin Honda Hyundai Huawei Heineken Ikea Instagram Iberia Intel Jaguar Jeep Lego Lexus Lacoste Levis Lays Mercadona Mercedes Microsoft Nike Nintendo Netflix Nestlé Opel Oreo Omega Pepsi Puma Porsche Peugeot Philips Renault Rolex Reebok Samsung Sony Seat Spotify Starbucks Toyota Tesla Tefal Telepizza Volkswagen Volvo Visa Vans Zara Facebook Donettes Estrella Oral';
const CATS=[['Nombre',()=>typeof NOMBRES==='object'?NOMBRES.flat():['Ana','Blas','Carmen','David']],['Animal','Animales'],['País o ciudad','Países','Ciudades y regiones'],['Comida o bebida','Comida','Frutas y verduras','Bebidas'],['Profesión','Oficios'],['Objeto','Casa','Herramientas y objetos','Ropa y complementos'],['Color',()=>COLOR.split(' ')],['Marca',()=>MARCA.split(' ')]];
const nor=t=>String(t??'').toLowerCase().replace(/ñ/g,'\u0001').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\u0001/g,'ñ').replace(/[^a-zñ0-9 ]/g,'').replace(/\s+/g,' ').trim();
const sin=t=>nor(t).replace(/^(el|la|los|las|un|una) (?=.)/,'');
let DIC=null;
const dic=(c,l)=>{DIC=DIC||CATS.map(([,...f])=>{const r={};for(const w of f.flatMap(x=>typeof x==='function'?x():PALABRAS[x].split(' ')))(r[nor(w)[0]]=r[nor(w)[0]]||[]).push(w);return r});return DIC[c][l.toLowerCase()]||[]};
const empieza=(w,l)=>{const a=nor(w),b=sin(w),x=l.toLowerCase();return b.length>1&&(b[0]===x||a[0]===x)};
const limpia=(r,n)=>rango(n).map(i=>String(Array.isArray(r)?r[i]??'':'').replace(/\s+/g,' ').trim().slice(0,24));
const conocida=(c,l,w)=>dic(c,l).some(x=>nor(x)===sin(w));
/* ¿anulada? Basta con quien la escribió; si no, más de la mitad de las demás personas */
const nula=(s,c,j)=>{const v=s.mar[c][j];if(!v.length)return false;return s.uno||v.includes(j)||v.length*2>s.hum.filter(p=>p!==j).length};
const puntos=(s,c)=>{const w=s.res.map((r,j)=>empieza(r[c],s.let)&&!nula(s,c,j)?sin(r[c]):''),b=w.filter(Boolean).length;return w.map(x=>!x?0:b===1?20:w.filter(y=>y===x).length>1?5:10)};
/* no se espera a quien se ha desconectado */
const listos=s=>s.hum.every(q=>s.ok[q]||typeof M==='object'&&M.modo==='host'&&M.jug[q]&&fuera(M.jug[q]));
const TIRA=2900,RECOGE=1100,REPASO=90000;
function ronda(s){const q=LETRAS.filter(l=>!s.us.includes(l));s.let=elige(q);s.us.push(s.let);s.r++;s.fase='letra';s.auto=TIRA;s.k++;s.res=rango(s.n).map(()=>Array(s.nc).fill(''));s.mar=rango(s.nc).map(()=>rango(s.n).map(()=>[]));s.ok=Array(s.n).fill(0);s.bot={};delete s.quien}
const escribe=s=>{s.fase='escribe';s.k++;s.t0=Date.now();s.auto=s.tm*1000;if(!s.uno)for(const p in s.bot)if(s.bot[p].fin<s.auto){s.auto=s.bot[p].fin;s.cpu=+p}};
function repasa(s){for(const p in s.bot){const b=s.bot[p],t=s.uno?s.tm*1000:s.fin-s.t0;s.res[p]=b.r.map((w,i)=>b.at[i]<=t+50?w:'')}s.fase='repaso';s.k++;s.auto=REPASO;s.msg=''}
function cierra(s){rango(s.nc).forEach(c=>puntos(s,c).forEach((x,j)=>s.pts[j]+=x));delete s.auto;
  if(s.r>=s.R){s.fase='fin';s.over={g:maximos(s.pts)};s.msg=`${Math.max(...s.pts)} puntos`;return}ronda(s)}
/* Lo que se está escribiendo en esta pantalla; no se pierde si la mesa se redibuja */
const hoja={k:'',r:[]};let reloj={k:'',fin:0},oido='',avisado=0,tEnv=0,dado0='';
const clave=(s,yo)=>(typeof M==='object'?M.num:0)+'|'+s.r+'|'+yo;
const entrega=p=>{if(typeof M!=='object')return;if(M.modo==='cliente')mandaRt(hoja.r);else JUEGOS.stop.rt(p,hoja.r)};
JUEGOS.stop={nombre:'Stop',min:2,max:8,maxLocal:6,siempre:true,cab:'Puntos',
  colores:n=>rango(n).map(i=>COLORES[i]||['#b6ff3b','#8fd0ff'][i-6]),orden:s=>rango(s.n).sort((a,b)=>s.pts[b]-s.pts[a]||a-b),
  ops:[{k:'R',t:'Rondas',v:[[3,'3'],[5,'5'],[8,'8']],d:3},{k:'tm',t:'Tiempo por ronda',v:[[60,'60 s'],[90,'90 s'],[120,'2 min']],d:90},{k:'nc',t:'Categorías',v:[[6,'6'],[8,'8']],d:6}],
  reglas:['En cada ronda sale una letra. Escribe una palabra que empiece por ella en cada categoría: nombre, animal, país o ciudad, comida o bebida, profesión y objeto. Con ocho, también color y marca.','Quien las tenga todas pulsa <b>¡Stop!</b> y los demás dejan de escribir. También se para al acabarse el tiempo.','<b>Puntos:</b> 10 por palabra, 5 si alguien más ha puesto la misma y 20 si nadie más tiene palabra en esa categoría.','<b>Repaso:</b> toca una palabra que no valga para anularla. Se anula si lo marca más de la mitad de los demás, o quien la escribió.','En el mismo dispositivo, cada uno juega la misma letra en su turno y las palabras se ven al final.','Gana quien sume más puntos.'],
  crea(n,o){const s={n,R:o.R,tm:o.tm,nc:o.nc,r:0,us:[],pts:Array(n).fill(0),hum:[],k:0,uno:typeof compartido==='function'&&compartido()?1:0};ronda(s);return s},
  turnos:s=>s.over?[]:s.fase==='espera'||s.fase==='escribe'&&s.uno?[s.t]:s.fase==='escribe'||s.fase==='repaso'?s.hum:[],
  jugadas:()=>[],
  vale(s,p,m){if(!m||m.p!==p)return false;
    if(m.q==='go')return s.fase==='espera';
    if(m.q==='stop')return s.fase==='escribe'&&limpia(m.r,s.nc).every(w=>empieza(w,s.let));
    if(s.fase!=='repaso')return false;if(m.q==='ok')return !s.ok[p];
    return m.q==='no'&&Number.isInteger(m.c)&&m.c>=0&&m.c<s.nc&&Number.isInteger(m.j)&&m.j>=0&&m.j<s.n&&!!s.res[m.j][m.c]&&!s.bot[m.j]},
  aplica(s,p,m){
    if(m.q==='go')return escribe(s);
    if(m.q==='stop'){s.res[p]=limpia(m.r,s.nc);return this.para(s,p)}
    if(m.q==='no'){const v=s.mar[m.c][m.j],i=v.indexOf(p);i<0?v.push(p):v.splice(i,1);s.ok=s.ok.map((x,j)=>j===p?x:0);return}
    s.ok[p]=1;if(s.uno||listos(s))cierra(s)},
  salta:s=>s.fase==='repaso'&&!s.uno&&listos(s), // se ha ido quien faltaba por contestar
  para(s,p){s.fin=Date.now();delete s.cpu;if(s.uno)return this.otro(s);s.quien=p;s.fase='recoge';s.k++;s.auto=RECOGE;s.tit=p>=0?'':'¡Tiempo!'},
  otro(s){if(!s.cola.length)return repasa(s);s.t=s.cola.shift();s.fase='espera';s.k++;delete s.auto},
  rt(p,d){const s=M.s;if(!s||s.uno||!(s.fase==='escribe'||s.fase==='recoge')||!s.hum.includes(p))return;s.res[p]=limpia(d,s.nc)},
  tic(s,per){
    if(s.fase==='letra'){const nv=rango(s.n).map(per);s.hum=rango(s.n).filter(p=>nv[p]<0);
      nv.forEach((v,p)=>{if(v<0)return;let t=3000;const at=[],r=rango(s.nc).map(c=>{const l=dic(c,s.let),w=l.length&&Math.random()<[.62,.82,.96][v]?elige(l).replace(/^./,x=>x.toUpperCase()):'';t+=([11,7.5,5][v]+Math.random()*4)*1000;at.push(t);return w});s.bot[p]={r,at,fin:r.every(Boolean)?t+1200:1e9}});
      if(s.uno){s.cola=s.hum.slice();return this.otro(s)}return escribe(s)}
    if(s.fase==='escribe'){if(s.uno&&typeof M==='object'&&hoja.k===clave(s,s.t))s.res[s.t]=limpia(hoja.r,s.nc);return this.para(s,s.cpu??-1)}
    if(s.fase==='recoge'){delete s.tit;return repasa(s)}
    cierra(s)},
  vista(s,p){if(s.fase==='escribe'){const q=typeof M==='object'&&M.auK===M.num+'|'+s.k?M.auT-Date.now()+(s.tm*1000-s.auto):s.tm*1000;s.queda=Math.max(0,q);s.auto=s.tm*1000;delete s.cpu}
    if(s.fase!=='repaso'&&s.fase!=='fin'){s.res=s.res.map((r,j)=>j===p&&!s.uno?r:r.map(()=>''));}s.bot=Object.fromEntries(Object.keys(s.bot).map(k=>[k,1]));return s},
  ia(){return null},
  lema:s=>s.fase==='letra'?`Ronda ${s.r} de ${s.R}`:s.fase==='espera'?`Turno de <b>${esc(M.jug[s.t].nom)}</b>`:s.fase==='escribe'?`Palabras con la <b>${s.let}</b>`:s.fase==='recoge'?s.quien>=0?`<b>¡Stop!</b> de ${esc(M.jug[s.quien].nom)}`:'<b>¡Tiempo!</b>':`Ronda ${s.r} de ${s.R}: letra <b>${s.let}</b>`,
  pie:(s,yo)=>s.fase==='repaso'?`<p>${s.uno||yo<0?'Toca una palabra para anularla.':s.ok[yo]?'Esperando a los demás…':'Toca una palabra que no valga para anularla.'}</p>`:'',
  info:(s,p)=>s.pts[p]+(s.n>6?'':s.pts[p]===1?' punto':' puntos')+(s.fase==='repaso'&&s.ok[p]&&s.n<7?' · Listo':''),
  son(s){const k=M.num+'|'+s.k;if(k===oido)return [];oido=k;
    return s.fase==='letra'?[...rango(14).map(i=>[500+i%3*120,.05+i*i*.0105,.03,300,'square',.35]),[660,2.25,.12],[990,2.37,.25]]:s.fase==='recoge'?[[740,0,.16,0,'square',.9],[740,.2,.16,0,'square',.9],[520,.4,.4,260,'sawtooth',.9]]:s.fase==='escribe'?[[880,0,.1]]:'pon'},
  pinta(s,yo,u){
    const cats=rango(s.nc);
    if(s.fase==='letra'){const f=baraja(LETRAS.filter(l=>l!==s.let)).slice(0,13);return `<div class="stc"><div class="stb"><div class="str">${[...f,s.let].map(l=>`<i>${l}</i>`).join('')}</div></div></div>`}
    if(s.fase==='espera')return `<div class="stc"><div class="tapa"><h2>Pásale el dispositivo a ${u.nom[s.t]}</h2><p>El tiempo empieza al pulsar.</p><button class="bt pri gr" ${dm({p:s.t,q:'go'})}>Soy ${u.nom[s.t]}, empezar</button></div></div>`;
    if(s.fase==='escribe'||s.fase==='recoge'){
      const k=clave(s,yo);if(hoja.k!==k){hoja.k=k;hoja.r=yo>=0&&s.res[yo]?s.res[yo].slice():cats.map(()=>'')}
      if(s.fase==='recoge'){if(yo>=0&&dado0!==k){dado0=k;entrega(yo)}}
      else if(reloj.k!==k+s.k){reloj={k:k+s.k,fin:Date.now()+s.queda};avisado=6}
      const q=s.fase==='escribe',bien=w=>empieza(w,s.let);
      return `<div class="ste ${q?'':'par'}"><div class="sth"><div class="stb ch"><i>${s.let}</i></div><div class="sre"><b id="st-reloj">${q?Math.ceil((reloj.fin-Date.now())/1000):0}</b><u style="--t:${s.tm}s;--d:${q?Math.round(reloj.fin-Date.now()-s.tm*1000):0}ms"></u></div></div>
      <div class="stf">${cats.map(c=>`<label><span>${CATS[c][0]}</span><input class="sti ${bien(hoja.r[c])?'si':hoja.r[c]?'no':''}" id="st-${c}" data-c="${c}" value="${esc(hoja.r[c]||'')}" maxlength="24" autocomplete="off" autocapitalize="sentences" spellcheck="false" enterkeyhint="next" ${q&&yo>=0?'':'disabled'} placeholder="${s.let}…"></label>`).join('')}</div>
      <button class="bt pri gr" id="st-s" ${du('stop')} ${q&&yo>=0&&hoja.r.every(bien)?'':'disabled'}>¡Stop!</button></div>`}
    const fin=s.fase==='fin',pu=cats.map(c=>puntos(s,c)),pr=!fin&&yo>=0&&!s.ok[yo];
    return `<div class="strp c${s.nc} ${s.n>5?'m':''}"><div class="stg">${cats.map(c=>`<section><h3>${CATS[c][0]}</h3>${s.res.map((r,j)=>{const w=r[c],n=nula(s,c,j),m=s.mar[c][j].length,mal=w&&!empieza(w,s.let),B=pr&&w&&!mal&&!s.bot[j],no=pr&&s.mar[c][j].includes(yo);return `<${B?'button':'div'} class="stw ${n?'nul':''} ${no?'mio':''} ${pu[c][j]?'':'cero'}" style="--c:${u.col[j]}" title="${u.nom[j]}" ${B?dm({p:yo,q:'no',c,j}):''}><i></i><b>${w?esc(w):'—'}</b>${m&&!n?`<em>${m}</em>`:''}<span>${pu[c][j]}</span></${B?'button':'div'}>`}).join('')}</section>`).join('')}</div>
      <div class="sts">${u.nom.map((n,j)=>`<div style="--c:${u.col[j]}"><i></i><b>${n}</b><span>+${suma(pu.map(x=>x[j]))}</span></div>`).join('')}</div>${fin||yo<0?'':`<button class="bt pri gr" ${pr?dm({p:yo,q:'ok'}):'disabled'}>${pr?s.r>=s.R?'Ver el resultado':s.uno||s.hum.length<2?'Siguiente ronda':'Está bien':'Esperando a los demás…'}</button>`}</div>`},
  ui(u,v,s,yo){if(v==='stop'&&s.fase==='escribe')return {p:yo,q:'stop',r:limpia(hoja.r,s.nc)}},
  _:{CATS,LETRAS,dic,empieza,puntos,nula,sin,conocida,hoja,arte(){const o=(r)=>rango(8).map(i=>{const a=(i*45+22.5)*Math.PI/180;return (r*Math.cos(a)).toFixed(1)+' '+(r*Math.sin(a)).toFixed(1)}).join('L'),
    L=(x,y,g,l,c)=>`<g transform="translate(${x} ${y}) rotate(${g})"><rect x="-13" y="-14" width="30" height="33" rx="7" fill="#000" opacity=".45"/><rect x="-15" y="-17" width="30" height="33" rx="7" fill="url(#${tinte(c)})" stroke="#fff" stroke-opacity=".4"/><text y="8" text-anchor="middle" font-size="23" font-weight="800" fill="#fff" font-family="Segoe UI,system-ui,sans-serif">${l}</text></g>`;
    return `${L(24,36,-14,'A','#00e5ff')}${L(137,32,13,'M','#9d6bff')}${L(25,78,10,'S','#9d6bff')}${L(136,77,-12,'E','#00e5ff')}<path d="M${o(50)}z" transform="translate(82 59)" fill="#000" opacity=".5"/><path d="M${o(50)}z" transform="translate(80 55)" fill="#fff"/><path d="M${o(46.5)}z" transform="translate(80 55)" fill="url(#${tinte('#ff3b5c')})"/><path d="M${o(41)}z" transform="translate(80 55)" fill="none" stroke="#fff" stroke-width="1.600" opacity=".6"/><text x="80" y="63.500" text-anchor="middle" font-size="25" font-weight="800" fill="#fff" font-family="Segoe UI,system-ui,sans-serif" letter-spacing=".5">STOP</text>`}}
};
if(typeof document==='object'){
  document.addEventListener('input',e=>{const i=e.target;if(!i.classList||!i.classList.contains('sti')||!M.s)return;hoja.r[+i.dataset.c]=i.value;const b=w=>empieza(w,M.s.let);i.classList.toggle('si',b(i.value));i.classList.toggle('no',!!i.value&&!b(i.value));
    document.getElementById('st-s').disabled=!hoja.r.every(b);if(!M.s.uno&&!tEnv)tEnv=setTimeout(()=>{tEnv=0;if(M.id==='stop'&&M.s&&M.s.fase==='escribe')entrega(quienSoy())},700)});
  document.addEventListener('keydown',e=>{const i=e.target;if(e.key!=='Enter'||!i.classList||!i.classList.contains('sti'))return;e.preventDefault();const n=document.getElementById('st-'+(+i.dataset.c+1));if(n)n.focus();else{const b=document.getElementById('st-s');if(!b.disabled)b.focus()}});
  setInterval(()=>{const e=document.getElementById('st-reloj');if(!e||M.id!=='stop'||!M.s||M.s.fase!=='escribe')return;const q=Math.max(0,Math.ceil((reloj.fin-Date.now())/1000));if(e.textContent!==String(q))e.textContent=q;e.parentNode.classList.toggle('poco',q<=10);if(q<avisado&&q>0){avisado=q;suena([[1000,0,.05,0,'square',.5]])}},200);
}
}
