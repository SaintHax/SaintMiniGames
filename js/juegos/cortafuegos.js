{
/* Cortafuegos: juego propio de cartas. Se montan módulos, se cuelan fallos y se protegen con parches.
   Carta: {i, t, c}. t: m módulo, f fallo, p parche, o el nombre de un programa. c: color 0-3, 4 = comodín.
   Sistema de cada jugador: módulos {c, m, x}, donde x son los fallos o los parches que lleva encima. */
const C=['#00e5ff','#ff2bd6','#ffb61f','#2ee89a'],MOD=['Núcleo','Red','Energía','Memoria','Comodín'];
const PRO={canje:['Canje','Cambia un módulo tuyo por uno de un rival.'],saqueo:['Saqueo','Quédate con un módulo de un rival.'],volcado:['Volcado','Pasa tus fallos a módulos libres de tus rivales.'],apagon:['Apagón','Un rival pierde su próximo turno.'],copia:['Copia','Recupera un módulo de los descartes.']};
const MAZO=[];for(let c=0;c<4;c++){for(let k=0;k<5;k++)MAZO.push({t:'m',c});for(let k=0;k<4;k++)MAZO.push({t:'f',c},{t:'p',c})}
MAZO.push({t:'m',c:4},{t:'m',c:4},{t:'f',c:4},{t:'f',c:4},{t:'p',c:4},{t:'p',c:4},{t:'p',c:4});for(const t in PRO)MAZO.push({t,c:-1},{t,c:-1});MAZO.forEach((x,i)=>x.i=i);
const est=m=>!m.x.length?'libre':m.x[0].t==='f'?'fallo':m.x.length>1?'blindado':'parche',sano=m=>est(m)!=='fallo',blin=m=>m.x.length>1;
const pega=(a,b)=>a===b||a===4||b===4,casa=(x,m)=>pega(x.c,m.c)||m.x.some(y=>pega(x.c,y.c)); // vale el color del módulo o el de lo que lleva encima
const mod=(s,p,c)=>s.sis[p].find(m=>m.c===c),hay=(s,p,c)=>!!mod(s,p,c),sanos=(s,p)=>s.sis[p].filter(sano).length;
const otros=(s,p)=>rango(s.n-1).map(k=>(p+k+1)%s.n);
const destinos=(s,p,m)=>otros(s,p).flatMap(q=>s.sis[q].filter(y=>!y.x.length&&pega(m.x[0].c,y.c)).map(y=>[q,y]));
function acciones(s,p,x){
  const r=[],i=x.i;
  if(x.t==='m'){if(!hay(s,p,x.c))r.push({i})}
  else if(x.t==='p'){for(const m of s.sis[p])if(!blin(m)&&(est(m)==='fallo'?casa(x,m):pega(x.c,m.c)))r.push({i,p,k:m.c})}
  else if(x.t==='volcado'){if(s.sis[p].some(m=>est(m)==='fallo'&&destinos(s,p,m).length))r.push({i})}
  else if(x.t==='copia'){for(let k=0;k<5;k++)if(!hay(s,p,k)&&s.des.some(y=>y.t==='m'&&y.c===k))r.push({i,k})}
  else for(const q of otros(s,p)){
    if(x.t==='apagon'){if(!s.sal[q])r.push({i,p:q});continue}
    for(const m of s.sis[q]){if(blin(m))continue;
      if(x.t==='f'){if(casa(x,m))r.push({i,p:q,k:m.c})}
      else if(x.t==='saqueo'){if(!hay(s,p,m.c))r.push({i,p:q,k:m.c})}
      else for(const w of s.sis[p])if(!blin(w)&&(w.c===m.c||!hay(s,p,m.c)&&!hay(s,q,w.c)))r.push({i,p:q,k:m.c,w:w.c})}}
  return r}
const jugables=(s,p)=>s.man[p].flatMap(x=>x?acciones(s,p,x):[]);
function tirables(s,p){let r=[[]];for(const x of s.man[p])if(x)r=r.flatMap(a=>[a,[...a,x.i]]);r=r.filter(a=>a.length);return (r.length?r:[[]]).map(d=>({d}))}
function roba(s,p){while(s.man[p].length<s.mano){if(!s.mazo.length){if(!s.des.length)return;s.mazo=baraja(s.des);s.des=[]}s.man[p].push(s.mazo.pop())}}
const quita=(s,p,m)=>{s.sis[p]=s.sis[p].filter(y=>y!==m)},pone=(s,p,m)=>{s.sis[p].push(m);s.sis[p].sort((a,b)=>a.c-b.c)};
const nom=c=>MOD[c],de=c=>`${c===0||c===4?'el':'la'} ${nom(c)}`;
/* ---------- Dibujos ---------- */
const ICO=[
 '<path d="M-8-15v4M0-15v4M8-15v4M-8 11v4M0 11v4M8 11v4M-15-8h4M-15 0h4M-15 8h4M11-8h4M11 0h4M11 8h4" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/><rect x="-11" y="-11" width="22" height="22" rx="4.500" fill="currentColor"/><rect x="-5.500" y="-5.500" width="11" height="11" rx="2.500" fill="#0b0a12"/>',
 '<path d="M0-9L-10 8H10zM0-9V1M-10 8L0 1 10 8" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linejoin="round"/><circle cy="-10" r="5" fill="currentColor"/><circle cx="-10.500" cy="9" r="5" fill="currentColor"/><circle cx="10.500" cy="9" r="5" fill="currentColor"/><circle cy="1.500" r="3" fill="currentColor"/>',
 '<path d="M4-15L-11 3H-2L-4 15 11-4H2z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
 '<path d="M-12-10v20c0 6 24 6 24 0v-20" fill="currentColor"/><ellipse cy="-10" rx="12" ry="4.600" fill="currentColor" stroke="#0b0a12" stroke-width="1.800"/><path d="M-12-3c0 6 24 6 24 0M-12 4c0 6 24 6 24 0" fill="none" stroke="#0b0a12" stroke-width="1.800"/>',
 `<g transform="translate(0 4) scale(.8)" fill="currentColor">${CORONA}</g>`];
const FALLO='<path d="M-6-8L-13-13M6-8L13-13M-8-1H-16M8-1H16M-7 6L-13 13M7 6L13 13" stroke="currentColor" stroke-width="2.800" stroke-linecap="round" fill="none"/><path d="M0-13L8-7V6L0 14-8 6V-7z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M-4.500-4l4 3-4 3M4.500-4l-4 3 4 3" stroke="#0b0a12" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M-3 7h6" stroke="#0b0a12" stroke-width="2" stroke-linecap="round"/>';
const PARCHE='<path d="M0-15L13-10V-1C13 7 7 12 0 16-7 12-13 7-13-1V-10z" fill="currentColor" stroke="currentColor" stroke-width="1.500" stroke-linejoin="round"/><path d="M-5.500 0.500L-1.500 5 6-4.500" fill="none" stroke="#0b0a12" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round"/>';
const trazo=d=>`<path d="${d}" fill="none" stroke="currentColor" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round"/>`;
const IPRO={canje:trazo('M-13-5H11M5-11L12-5 5 1M13 7H-11M-5 1L-12 7-5 13'),saqueo:trazo('M-11-12V0A11 11 0 0 0 11 0V-12M-5-12V0A5 5 0 0 0 5 0V-12M-11-12H-5M5-12H11M-11-5H-5M5-5H11'),volcado:trazo('M0-4V-14M-4-10L0-14 4-10M-4 3L-13 9M-13 3.500V9H-7.500M4 3L13 9M13 3.500V9H7.500')+'<circle r="4" fill="currentColor"/>',apagon:trazo('M0-14V-1M-7-9.500A12 12 0 1 0 7-9.500'),copia:trazo('M-12-1A12 12 0 1 1-8 9M-13 11L-8.500 9.500-10 5M0-6V1L5 4')};
const tono=c=>c===4||c<0?'#fff':C[c];
const aro=c=>c===4?'url(#gT)':c<0?'#b9a6ff':C[c];
const rotulo=x=>x.t==='m'?MOD[x.c]:x.t==='f'?'Fallo':x.t==='p'?'Parche':PRO[x.t][0];
const descr=x=>x.t==='m'?`Módulo: ${MOD[x.c]}`:x.t==='f'||x.t==='p'?`${rotulo(x)} ${x.c===4?'comodín':'de '+MOD[x.c]}`:`${PRO[x.t][0]}. ${PRO[x.t][1]}`;
function carta(x,cls=''){
  if(!x)return `<svg class="ccf ${cls}" viewBox="0 0 60 88" aria-hidden="true"><rect x="1" y="1" width="58" height="86" rx="9" fill="url(#gN)" stroke="url(#gT)" stroke-width="2"/><path d="M12 22H24L30 28V60L36 66H48M12 66H20M40 22H48" fill="none" stroke="url(#gT)" stroke-width="1.500" opacity=".5"/><g transform="translate(30 46) scale(.85)" fill="url(#gT)">${CORONA}</g></svg>`;
  const pr=x.c<0,m=x.t==='m',dib=m?ICO[x.c]:x.t==='f'?FALLO:x.t==='p'?PARCHE:IPRO[x.t],col=tono(x.c);
  const fondo=pr?'url(#gP)':m?(x.c===4?'url(#gT)':`url(#${tinte(C[x.c])})`):'#17142e';
  return `<svg class="ccf ${cls}" viewBox="0 0 60 88" role="img" aria-label="${descr(x)}"><rect width="60" height="88" rx="10" fill="#0b0a12"/><rect x="2" y="2" width="56" height="84" rx="8.500" fill="${fondo}" stroke="${m?'#ffffff59':aro(x.c)}" stroke-width="${m?.9:2.400}"/>${m?'<path d="M30 13L50 24.500V47.500L30 59 10 47.500V24.500z" fill="#0b0a12" opacity=".92"/>':x.t==='f'?`<path d="M4 20L20 4M4 34L34 4M26 84L56 54M40 84L56 68" stroke="${aro(x.c)}" stroke-width="3.500" opacity=".22"/>`:x.t==='p'?`<circle cx="30" cy="36" r="22.500" fill="none" stroke="${aro(x.c)}" stroke-width="1.500" stroke-dasharray="3 3.500" opacity=".7"/>`:'<circle cx="30" cy="36" r="21" fill="#0b0a12" opacity=".5"/>'}
  <g transform="translate(30 36) scale(${m?.92:1})" style="color:${x.c===4?'#fff':pr?'#fff':col}">${dib}</g>${x.c===4&&!m?C.map((c,i)=>`<circle cx="${19.500+i*7}" cy="65" r="2.400" fill="${c}"/>`).join(''):''}
  <text x="30" y="${x.c===4&&!m?79:76}" text-anchor="middle" font-size="${x.c===4&&!m?9.500:10.500}" font-weight="800" fill="${m?'#0b0a12':'#fff'}" font-family="Segoe UI,system-ui,sans-serif">${rotulo(x)}</text></svg>`}
/* Módulo ya montado: el dibujo y, encima, su estado */
function pieza(m){const e=est(m),col=m.c===4?'url(#gT)':`url(#${tinte(C[m.c])})`,ins=(y,q)=>`<g transform="translate(${q} 65)"><circle r="12.500" fill="#0b0a12"/><circle r="11" fill="#17142e" stroke="${aro(y.c)}" stroke-width="1.800"/><g transform="scale(.44)" style="color:${tono(y.c)}">${y.t==='f'?FALLO:PARCHE}</g></g>`;
  return `<svg viewBox="0 0 60 78" role="img" aria-label="${nom(m.c)}, ${{libre:'sin proteger',fallo:'con un fallo',parche:'con un parche',blindado:'blindado'}[e]}"><rect width="60" height="64" rx="11" fill="#0b0a12"/><rect x="2" y="2" width="56" height="60" rx="9.500" fill="${col}" ${e==='fallo'?'opacity=".38"':''}/><rect x="8" y="8" width="44" height="40" rx="8" fill="#0b0a12" opacity=".9"/><g transform="translate(30 28)" style="color:${tono(m.c)}" ${e==='fallo'?'opacity=".45"':''}>${ICO[m.c]}</g>${e==='fallo'?'<path d="M2 20L16 26 12 36 27 42 22 52 32 62" fill="none" stroke="#ff3b5c" stroke-width="2.600" stroke-linejoin="round"/>':''}${e==='blindado'?'<rect x="1.500" y="1.500" width="57" height="61" rx="10" fill="none" stroke="url(#gO)" stroke-width="3.400"/>':''}${m.x.length===2?ins(m.x[0],19)+ins(m.x[1],41):m.x.length?ins(m.x[0],30):''}</svg>`}
/* ---------- CPU: prueba cada jugada y compara cómo queda la mesa ---------- */
const VAL={libre:10,parche:14,blindado:19,fallo:3},PASO=[0,2,7,20,60,60];
const fuerza=(s,p)=>suma(s.sis[p].map(m=>VAL[est(m)]))+PASO[Math.min(5,sanos(s,p)+4-s.meta)]-(s.sal[p]?9:0);
const nota=(s,p)=>{if(s.over)return s.over.g[0]===p?1000:-1000;const r=otros(s,p).map(q=>fuerza(s,q)),m=Math.max(...r);return fuerza(s,p)-m-.3*(suma(r)-m)};
/* La CPU difícil ensaya cada jugada en partidas rápidas. Las cartas que no ve se reparten al azar. */
function supone(s){const v=new Set([...s.man.flat().filter(Boolean),...s.des,...s.sis.flat().flatMap(m=>[m.m,...m.x])].map(x=>x.i)),r=baraja(MAZO.filter(x=>!v.has(x.i)));s.man=s.man.map(h=>h.map(x=>x||r.pop()));s.mazo=r;return s}
const inutil=(s,p,h)=>h.filter(x=>x.t==='m'?hay(s,p,x.c):!acciones(s,p,x).length);
function ensaya(s,p){for(let k=0;k<16&&!s.over;k++){const q=s.t,h=s.man[q],l=jugables(s,q),mo=l.filter(m=>h.find(x=>x.i===m.i).t==='m'),d=inutil(s,q,h);
    G.aplica(s,q,mo.length?elige(mo):l.length?elige(l):{d:(d.length?d:h).map(x=>x.i)})}
  if(s.over)return s.over.g[0]===p?1:0;const r=Math.max(...otros(s,p).map(q=>fuerza(s,q)));return .5+Math.max(-.45,Math.min(.45,(fuerza(s,p)-r)/110))}
function piensa(s,p){const h=s.man[p].filter(Boolean),d=inutil(s,p,h),op=[...jugables(s,p),...(d.length?[{d:d.map(x=>x.i)}]:[]),...(h.length?[{d:h.filter(x=>x.t!=='m'||hay(s,p,x.c)).map(x=>x.i)}].filter(x=>x.d.length):[{d:[]}])];
  if(op.length<2)return op[0]||{d:[h[0].i]};const tot=op.map(()=>0),V=Math.max(8,Math.min(30,260/op.length|0));
  for(let v=0;v<V;v++){const b=supone(copia(s));op.forEach((m,i)=>{const c=copia(b);G.aplica(c,p,m);tot[i]+=ensaya(c,p)})}
  return op[mejores(rango(op.length),i=>tot[i])[0]]}
const G=JUEGOS.cortafuegos={nombre:'Cortafuegos',min:2,max:6,
  ops:[{k:'meta',t:'Módulos para ganar',v:[[4,'4 módulos'],[3,'3 módulos']],d:4},{k:'mano',t:'Cartas en la mano',v:[[3,3],[4,4]],d:3}],
  reglas:['Monta tu sistema. Gana quien tenga antes 4 módulos distintos sin fallos. El Comodín cuenta como uno más.','<b>En tu turno:</b> juega una carta o descarta las que quieras. Después se roba hasta completar la mano.','<b>Módulos:</b> Núcleo, Red, Energía, Memoria y Comodín. No puedes repetir ninguno.','<b>Fallos:</b> van a un módulo rival del mismo color. Si está libre, lo estropean. Si tiene un parche, lo quitan. Si ya tenía un fallo, el módulo se pierde.','<b>Parches:</b> van a un módulo tuyo del mismo color. Arreglan un fallo o protegen el módulo. Con dos parches queda blindado y ya nada le afecta.','<b>Color:</b> las cartas comodín sirven con cualquiera. Para quitar un parche, arreglar un fallo o destruir un módulo, también vale el color de la carta que lleva encima.',...Object.values(PRO).map(([a,b])=>`<b>${a}:</b> ${b}`),'Canje y Saqueo se llevan el módulo tal como está, pero nunca uno blindado ni uno que ya tengas.'],
  oculto:()=>true,
  crea(n,o,ini){const s={n,meta:o.meta,mano:o.mano,mazo:baraja(MAZO.map(x=>({...x}))),des:[],man:rango(n).map(()=>[]),sis:rango(n).map(()=>[]),sal:Array(n).fill(0),t:ini%n,ult:null,msg:`Empieza {${ini%n}}`};for(let p=0;p<n;p++)roba(s,p);return s},
  turnos:s=>[s.t],
  jugadas:(s,p)=>[...jugables(s,p),...tirables(s,p)],
  aplica(s,p,m){
    s.ult=null;
    if(m.d){const d=s.man[p].filter(x=>x&&m.d.includes(x.i));s.man[p]=s.man[p].filter(x=>!d.includes(x));s.des.push(...d);s.msg=`{${p}} descarta ${d.length===1?'una carta':d.length+' cartas'}`}
    else{
      const x=s.man[p].find(y=>y&&y.i===m.i),q=m.p;s.man[p]=s.man[p].filter(y=>y!==x);let tira=true;
      if(x.t==='m'){pone(s,p,{c:x.c,m:x,x:[]});tira=false;s.msg=`{${p}} monta ${de(x.c)}`;s.ult=[p,x.c]}
      else if(x.t==='f'||x.t==='p'){const y=mod(s,q,m.k),e=est(y);s.ult=[q,y.c];
        if(x.t==='f'){if(e==='libre'){y.x=[x];tira=false;s.msg=`{${p}} cuela un fallo en ${de(y.c)} de {${q}}`}else if(e==='parche'){s.des.push(...y.x);y.x=[];s.msg=`{${p}} quita el parche de ${de(y.c)} de {${q}}`}else{quita(s,q,y);s.des.push(y.m,...y.x);s.msg=`{${p}} destruye ${de(y.c)} de {${q}}`}}
        else if(e==='fallo'){s.des.push(...y.x);y.x=[];s.msg=`{${p}} arregla ${de(y.c)}`}else{y.x.push(x);tira=false;s.msg=`{${p}} ${y.x.length>1?'blinda':'protege'} ${de(y.c)}`}}
      else if(x.t==='saqueo'){const y=mod(s,q,m.k);quita(s,q,y);pone(s,p,y);s.ult=[p,y.c];s.msg=`{${p}} se lleva ${de(y.c)} de {${q}}`}
      else if(x.t==='canje'){const y=mod(s,q,m.k),w=mod(s,p,m.w);quita(s,q,y);quita(s,p,w);pone(s,p,y);pone(s,q,w);s.ult=[p,y.c];s.msg=`{${p}} cambia ${de(w.c)} por ${de(y.c)} de {${q}}`}
      else if(x.t==='volcado'){let k=0;for(const y of baraja(s.sis[p].filter(z=>est(z)==='fallo'))){const d=destinos(s,p,y);if(!d.length)continue;elige(d)[1].x=y.x;y.x=[];k++}s.msg=`{${p}} pasa ${k===1?'un fallo':k+' fallos'} a sus rivales`}
      else if(x.t==='apagon'){s.sal[q]=1;s.msg=`{${p}} apaga a {${q}}, que pierde un turno`}
      else{const k=s.des.findIndex(y=>y.t==='m'&&y.c===m.k),y=s.des.splice(k,1)[0];pone(s,p,{c:y.c,m:y,x:[]});s.ult=[p,y.c];s.msg=`{${p}} recupera ${de(y.c)}`}
      if(tira)s.des.push(x)}
    const g=[p,...otros(s,p)].find(q=>sanos(s,q)>=s.meta);if(g!==undefined){s.over={g:[g]};return}
    roba(s,p);let t=(p+1)%s.n;while(s.sal[t]){s.sal[t]=0;t=(t+1)%s.n}s.t=t},
  vista(s,p){if(!s.over)s.man=s.man.map((h,i)=>i===p?h:h.map(()=>null));s.mazo=s.mazo.map(()=>null);return s},
  ia(s,p,nv){
    if(nv===2)return piensa(s,p);
    if(Math.random()<[.4,.12][nv]){const h=s.man[p].filter(Boolean);if(h.length)return {d:[elige(h).i]}} // despistes
    const n0=nota(s,p),ruido=[34,9][nv],l=jugables(s,p).map(m=>{const c=copia(s);G.aplica(c,p,m);return [m,nota(c,p)-n0+Math.random()*ruido]});
    const b=mejores(l,x=>x[1])[0];if(b&&b[1]>0)return b[0];
    const h=s.man[p].filter(Boolean),vis=new Set(),d=h.filter(x=>{const k=x.t+x.c,r=vis.has(k)||(x.t==='m'?hay(s,p,x.c):!acciones(s,p,x).length);vis.add(k);return r}); // fuera lo repetido y lo que ahora no sirve
    if(d.length)return {d:d.map(x=>x.i)};if(b&&b[1]>-1)return b[0];
    return {d:h.length?[mejores(h,x=>x.t==='f'?3:x.t==='p'?2:1)[0].i]:[]}},
  info:(s,p)=>`${sanos(s,p)} de ${s.meta}${s.sal[p]?' · Pierde un turno':''}`,
  ui(u,v,s,p){
    if(v.w!==undefined){u.sel=u.sel===v.w?null:v.w;return}
    const l=(u.cam||[]).filter(i=>s.man[p].some(x=>x&&x.i===i)),i=l.indexOf(v.c);i<0?l.push(v.c):l.splice(i,1);u.cam=l;u.sel=null},
  pinta(s,yo,u){
    const p=yo>=0?yo:0,man=yo>=0?s.man[yo]:[],pu=!!u.puede,sel=pu?(u.cam||[]).filter(i=>man.some(x=>x&&x.i===i)):[],x=sel.length===1?man.find(y=>y.i===sel[0]):null,ac=x?acciones(s,p,x):[],w=u.sel??null;
    const zona=q=>{const mia=q===p&&yo>=0,ap=x&&x.t==='apagon'&&ac.find(a=>a.p===q);
      return `<section class="cfz ${mia?'mia':''} ${s.t===q&&!s.over?'act':''} ${s.over&&s.over.g.includes(q)?'gana':''}" style="--c:${u.col[q]}"><header><i></i><b>${u.nom[q]}</b><span>${s.sal[q]?'Pierde un turno':`${sanos(s,q)} de ${s.meta}`}</span></header><div class="cfs">${rango(5).map(c=>{const m=mod(s,q,c);
        if(!m)return `<div class="hue" aria-label="Falta ${nom(c)}"><svg viewBox="0 0 60 78" aria-hidden="true"><rect x="2" y="2" width="56" height="60" rx="10" fill="#0b0a2080" stroke="#4b44a0" stroke-width="1.500" stroke-dasharray="4 4"/><g transform="translate(30 32) scale(.8)" style="color:#5d56b8" opacity=".7">${ICO[c]}</g></svg></div>`;
        const f=`data-f="${m.m.i}"`,cl=`${s.ult&&s.ult[0]===q&&s.ult[1]===c?'ult':''}`;let a=null;
        if(x&&x.t==='canje'){if(mia){if(ac.some(z=>z.w===c))return `<button class="obj ${w===c?'sel':''} ${cl}" ${f} ${du({w:c})}>${pieza(m)}</button>`}else a=ac.find(z=>z.p===q&&z.k===c&&z.w===w)}else a=ac.find(z=>z.p===q&&z.k===c);
        return a?`<button class="obj ${cl}" ${f} ${dm(a)}>${pieza(m)}</button>`:`<div class="${cl}" ${f}>${pieza(m)}</div>`}).join('')}</div>${ap?`<button class="bt pri cfa" ${dm(ap)}>Apagar</button>`:''}</section>`};
    const dir=ac.length===1&&ac[0].p===undefined&&ac[0].k===undefined?ac[0]:null,tirar=sel.length?tirables(s,p).find(d=>d.d.length===sel.length&&sel.every(i=>d.d.includes(i))):!man.length&&pu?{d:[]}:null;
    const nota=!pu?'':sel.length>1?'Puedes descartar varias a la vez.':!x?'Elige una carta para jugarla, o varias para descartarlas.':!ac.length?`${descr(x)}${/[.]$/.test(descr(x))?'':'.'} Ahora no se puede jugar.`:x.t==='canje'?(w===null?'Toca el módulo tuyo que quieres dar.':'Toca el módulo que quieres recibir.'):x.t in PRO?PRO[x.t][1]:x.t==='m'?'Añádelo a tu sistema.':x.t==='f'?'Toca el módulo rival que quieres estropear.':'Toca el módulo tuyo que quieres arreglar o proteger.';
    const riv=otros(s,p).concat(yo<0?[0]:[]),top=s.des[s.des.length-1];
    return `<div class="cf r${riv.length}"><div class="cfr">${riv.map(zona).join('')}</div>
      <div class="cfm">${yo>=0?zona(p):''}<div class="cfp"><div>${carta(null)}<span>Mazo: ${s.mazo.length}</span></div><div>${top?carta(top):'<svg class="ccf" viewBox="0 0 60 88" aria-hidden="true"><rect x="2" y="2" width="56" height="84" rx="9" fill="#0b0a2080" stroke="#4b44a0" stroke-width="1.500" stroke-dasharray="4 4"/></svg>'}<span>Descartes</span></div></div></div>
      ${yo>=0?`<div class="cfh"><div class="cfn">${man.map(y=>y?`<button class="${sel.includes(y.i)?'sel':''} ${pu&&!acciones(s,p,y).length?'no':''}" data-f="${y.i}" ${pu?du({c:y.i}):'disabled'} aria-pressed="${sel.includes(y.i)}">${carta(y)}</button>`:'').join('')}</div>
      <div class="cfb"><p>${s.over?'':nota}</p>${pu?`<div>${x&&x.t==='copia'?ac.map(a=>`<button class="bt pri" ${dm(a)}>${nom(a.k)}</button>`).join(''):dir?`<button class="bt pri" ${dm(dir)}>Jugar</button>`:''}<button class="bt" ${tirar?dm(tirar):'disabled'}>${sel.length>1?`Descartar ${sel.length}`:!man.length?'Robar':'Descartar'}</button></div>`:''}</div></div>`:''}</div>`},
  _:{carta,MAZO,acciones,est}
};
}
