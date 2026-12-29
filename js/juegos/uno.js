{
const C=['#ff3b5c','#2f8bff','#ffb61f','#1fd18a'],NC=['rojo','azul','amarillo','verde'];
const VAL=['0','1','2','3','4','5','6','7','8','9','salto','cambio','+2'];
const NV={salto:'Salta turno',cambio:'Cambio de sentido','+2':'Roba dos',color:'Cambio de color','+4':'Roba cuatro'};
const MAZO=[];for(let c=0;c<4;c++)for(const v of VAL){MAZO.push({c,v});if(v!=='0')MAZO.push({c,v})}
for(let k=0;k<4;k++)MAZO.push({c:4,v:'color'},{c:4,v:'+4'});MAZO.forEach((x,i)=>x.i=i);
const ptos=x=>x.c===4?50:/^\d$/.test(x.v)?+x.v:20;
const cima=s=>s.des[s.des.length-1];
const sig=(s,p,k=1)=>((p+s.dir*k)%s.n+s.n)%s.n;
function roba(s,p,k){let q=0;for(;k>0;k--){if(!s.mazo.length){const t=s.des.pop();s.mazo=baraja(s.des);s.des=[t]}if(!s.mazo.length)break;s.man[p].push(s.mazo.pop());q++}return q}
function reparte(s){const m=baraja(MAZO.map(x=>({...x})));s.man=rango(s.n).map(()=>m.splice(0,7));
  const k=m.findIndex(x=>/^\d$/.test(x.v));s.des=m.splice(k,1);s.mazo=m;s.col=cima(s).c;s.dir=1;s.deu=0;s.fase='j';s.rob=null}
function vale(s,p,x){
  if(!x)return false;
  if(s.fase==='rob')return x.i===s.rob&&casa(s,p,x);
  if(s.deu)return s.acum&&(x.v==='+4'||(x.v==='+2'&&cima(s).v==='+2'));
  return casa(s,p,x);
}
const legal4=(s,p)=>!s.man[p].some(y=>y&&y.c===s.col);
const casa=(s,p,x)=>x.v==='+4'?s.reto||legal4(s,p):x.c===4||x.c===s.col||x.v===cima(s).v;
const ICO={salto:'<circle r="11" fill="none" stroke-width="4.5"/><path d="M-7.5 7.5L7.5-7.5" stroke-width="4.5"/>',cambio:'<path d="M-10 4q0-11 12-11M-2-13l5 6-5 6M10-4q0 11-12 11M2 13l-5-6 5-6" fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'};
function carta(x,cls=''){
  const txt=(y,k,f,s)=>`<text y="${y}" text-anchor="middle" font-size="${k}" font-family="Segoe UI,system-ui,sans-serif" font-weight="900" fill="${f}">${s}</text>`;
  if(!x)return `<svg class="carta ${cls}" viewBox="0 0 60 90"><rect x="1" y="1" width="58" height="88" rx="8" fill="url(#gN)" stroke="url(#gT)" stroke-width="2"/><rect x="6" y="6" width="48" height="78" rx="5" fill="none" stroke="#fff" stroke-width=".7" opacity=".25"/><g transform="translate(30 40)" fill="url(#gT)">${CORONA}</g><g transform="translate(30 0)">${txt(70,14,'#eef0ff','UNO')}</g></svg>`;
  const neg=x.c===4,f=neg?'#26243e':C[x.c],num=/^\d$/.test(x.v),es=num||x.v[0]==='+',osc='#0f0e19',claro=neg?'#fff':f;
  const rueda=r=>C.map((c,i)=>`<path d="M0 0V${-r}A${r} ${r} 0 0 1 ${r} 0z" transform="rotate(${i*90})" fill="${c}"/>`).join('');
  const med=x.v==='color'?rueda(18):es?txt(num?15:11,num?42:30,claro,x.v):`<g stroke="${claro}">${ICO[x.v]}</g>`;
  const esq=es?txt(5,14,neg?'#fff':osc,x.v):x.v==='color'?rueda(6):`<g transform="scale(.42)" stroke="${osc}">${ICO[x.v]}</g>`;
  return `<svg class="carta ${cls}" viewBox="0 0 60 90"><rect width="60" height="90" rx="9" fill="${osc}"/><rect x="2" y="2" width="56" height="86" rx="7.500" fill="${neg?'url(#gN)':`url(#${tinte(f)})`}" ${neg?'stroke="url(#gT)" stroke-width="1.500"':'stroke="#fff" stroke-width=".8" stroke-opacity=".35"'}/><rect x="9" y="21" width="42" height="48" rx="21" fill="${osc}" transform="rotate(14 30 45)"/><rect x="9" y="21" width="42" height="48" rx="21" fill="none" stroke="#fff" stroke-width=".9" stroke-opacity=".4" transform="rotate(14 30 45)"/>${x.v==='+4'?C.map((c,i)=>`<rect x="${8+i*11.500}" y="76" width="9.500" height="5" rx="2.500" fill="${c}"/>`).join(''):''}<g transform="translate(30 45)">${med}</g><g transform="translate(13 13)">${esq}</g><g transform="translate(47 77) rotate(180)">${x.v==='+4'?'':esq}</g></svg>`;
}
const nom=x=>x.c===4?NV[x.v]:`${NV[x.v]||x.v} ${NC[x.c]}`;
JUEGOS.uno={nombre:'UNO',min:2,max:6,
  ops:[{k:'meta',t:'Partida',v:[[0,'Una ronda'],[200,'A 200 puntos'],[500,'A 500 puntos']],d:0},{k:'acum',t:'Acumular +2 y +4',v:[[0,'No'],[1,'Sí']],d:0},{k:'reto',t:'Desafiar el +4 (si no se acumulan)',v:[[1,'Sí'],[0,'No']],d:1},{k:'canta',t:'Cantar UNO',v:[[1,'Obligatorio'],[0,'No hace falta']],d:1}],
  reglas:['Cada jugador recibe 7 cartas. En tu turno, echa una carta del mismo color, número o símbolo que la de la mesa.','Si no puedes o no quieres, roba una. Si esa carta vale, puedes echarla en el momento.','<b>+2:</b> el siguiente roba 2 y pierde el turno. <b>Salta turno</b> y <b>cambio de sentido:</b> con dos jugadores, los dos hacen perder el turno al rival.','<b>Cambio de color:</b> vale siempre. <b>+4:</b> el siguiente roba 4 y pierde el turno. Solo es legal si no tienes ninguna carta del color de la mesa.','<b>Desafiar:</b> puedes echar un +4 aunque no debas, pero el siguiente puede desafiarte. Si hiciste trampa, robas tú las 4. Si no, roba 6 quien desafió y pierde el turno.','<b>Cantar UNO:</b> pulsa el botón antes de echar tu penúltima carta. Si se te olvida, robas 2.','<b>Acumular:</b> si lo activas, puedes responder a un +2 con otro +2 o con un +4, y a un +4 con otro +4. Quien no pueda, se lo lleva todo.','Por puntos: quien se queda sin cartas suma las de los demás (las de acción valen 20 y las comodín, 50).','<b>Controles:</b> Toca una carta para echarla o arrástrala a la mesa.'],
  oculto:s=>s.fase!=='fin'&&!s.over,
  crea(n,o,ini){const s={n,meta:o.meta,acum:!!o.acum,canta:!!o.canta,reto:!!o.reto&&!o.acum,pts:Array(n).fill(0),t:ini%n,ini:ini%n};reparte(s);return s},
  turnos:s=>s.fase==='fin'?[]:[s.t],
  jugadas(s,p){if(s.fase==='reto')return [{k:'acepta'},{k:'reto'}];const r=[];for(const x of s.man[p])if(vale(s,p,x)){if(x.c===4)for(let c=0;c<4;c++)r.push({i:x.i,c});else r.push({i:x.i})}
    r.push(s.fase==='rob'?{k:'pasa'}:{k:'roba'});return r},
  vale(s,p,m){if(!m||typeof m!=='object')return false;return this.jugadas(s,p).some(x=>x.k===m.k&&x.i===m.i&&x.c===m.c)},
  aplica(s,p,m){
    if(s.fase==='reto'){const q=s.ca,mal=s.ileg;s.fase='j';delete s.ileg;
      if(m.k==='acepta'){roba(s,p,4);s.msg=`{${p}} roba 4 y pierde el turno`;s.t=sig(s,p)}
      else if(mal){roba(s,q,4);s.msg=`{${p}} desafía y acierta: {${q}} tenía el color y roba 4`}
      else{roba(s,p,6);s.msg=`{${p}} desafía y falla: roba 6 y pierde el turno`;s.t=sig(s,p)}
      return}
    if(m.k==='roba'){s.ca=null;
      if(s.deu){const k=roba(s,p,s.deu);s.deu=0;s.msg=`{${p}} roba ${k} cartas y pierde el turno`;s.t=sig(s,p);return}
      const k=roba(s,p,1),x=s.man[p][s.man[p].length-1];s.msg=k?`{${p}} roba una carta`:`{${p}} pasa: no quedan cartas`;
      if(k&&casa(s,p,x)){s.fase='rob';s.rob=x.i}else s.t=sig(s,p);return}
    if(m.k==='pasa'){s.fase='j';s.rob=null;s.t=sig(s,p);s.msg=`{${p}} pasa`;return}
    const h=s.man[p],x=h.splice(h.findIndex(y=>y.i===m.i),1)[0],ileg=x.v==='+4'&&!legal4(s,p);let reta=false;s.fase='j';s.rob=null;s.des.push(x);s.col=x.c===4?m.c:x.c;s.ca=p;
    s.msg=x.c===4?`{${p}} pide ${NC[m.c]}`:/^\d$/.test(x.v)?`{${p}} echa un ${x.v} ${NC[x.c]}`:'';
    let salto=1;
    if(x.v==='salto'){salto=2;s.msg=`{${sig(s,p)}} pierde el turno`}
    if(x.v==='cambio'){s.dir=-s.dir;if(s.n===2)salto=2;s.msg='Cambio de sentido'}
    if(x.v==='+2'||x.v==='+4'){const k=+x.v[1],q=sig(s,p);
      if(s.acum&&h.length){s.deu+=k;s.msg+=(s.msg?'. ':'')+`{${q}} tiene ${s.deu} cartas encima`}
      else if(s.reto&&k===4&&h.length){reta=true;s.msg+=`. {${q}} puede desafiar el +4`}
      else{roba(s,q,s.deu+k);s.msg+=(s.msg?'. ':'')+`{${q}} roba ${s.deu+k}`;s.deu=0;salto=2}}
    if(!h.length){const pp=suma(s.man.map(y=>suma(y.map(ptos))));s.pts[p]+=pp;s.gr=p;s.fase='fin';s.msg=`{${p}} se queda sin cartas${s.meta?`: +${pp} puntos`:''}`;
      if(!s.meta||s.pts[p]>=s.meta)s.over={g:[p]};else s.auto=5500;return}
    if(h.length===1){if(s.canta&&!m.u){roba(s,p,2);s.msg=`A {${p}} se le olvida cantar UNO y roba 2`}else s.msg=`¡UNO! A {${p}} le queda una carta`+(s.msg?'. '+s.msg:'')}
    s.t=sig(s,p,salto);if(reta){s.fase='reto';s.ileg=ileg}},
  tic(s){delete s.auto;s.ini=(s.ini+1)%s.n;s.t=s.ini;s.ca=null;s.msg='Nueva ronda';reparte(s)},
  vista(s,p){if(s.fase!=='fin')s.man=s.man.map((h,i)=>i===p?h:h.map(()=>null));if(s.fase==='rob'&&s.t!==p)s.rob=null;delete s.ileg;s.nm=s.mazo.length;s.mazo=[];s.des=s.des.slice(-3);return s},
  ia(s,p,nv){if(s.fase==='reto'){const c=s.man[s.ca].length;return {k:Math.random()<(nv===2?(c>5?.3:.06):nv?.2:.35)?'reto':'acepta'}}
    const l=this.jugadas(s,p),j=l.filter(m=>!m.k),h=s.man[p];if(!j.length)return l[0];
    const u=h.length===2&&(nv===2||azar(nv?12:4)>0),cu=c=>h.filter(x=>x.c===c).length;let m;
    if(!nv)m=elige(j);else m=elige(mejores(j,q=>{const x=h.find(y=>y.i===q.i),riv=s.man[sig(s,p)].length;let v=0;
      if(x.v==='+4'&&!legal4(s,p))return -60;if(x.c===4)v=-25+cu(q.c)*3+(riv<3?30:0);else v=cu(x.c)*3+(nv===2?ptos(x)*.35:0);
      if(['+2','salto','+4'].includes(x.v))v+=riv<4?18:nv===2?-2:2;
      return v}));
    return u?{...m,u:true}:m},
  ui(u,v,s,yo){
    if(v==='uno'){u.uno=!u.uno;return}
    if(v==='no'){u.sel=null;return}
    const l=this.jugadas(s,yo).filter(m=>v.i===m.i&&(v.c===undefined||v.c===m.c));if(!l.length)return;
    if(l.length>1){u.sel=v.i;return}
    const m={...l[0]};if(u.uno)m.u=true;u.sel=null;u.uno=false;return m},
  info:(s,p)=>`${s.man[p].length} ${s.man[p].length===1?'carta':'cartas'}${s.meta?` · ${s.pts[p]} p.`:''}`,
  pinta(s,yo,u){const m=yo>=0?s.man[yo].filter(Boolean).slice().sort((a,b)=>a.c-b.c||VAL.indexOf(a.v)-VAL.indexOf(b.v)):[];
    const l=u.puede?this.jugadas(s,yo):[],ok=new Set(l.filter(x=>!x.k).map(x=>x.i)),kk=l.find(x=>x.k),nm=s.nm??s.mazo.length;
    const an=Math.max(0,m.length-1);
    return `<div class="uno"><div class="mesa-u" style="--cu:${C[s.col]}">
      <button class="mazo" ${kk&&kk.k==='roba'?dm(kk):'disabled'} aria-label="Robar del mazo">${carta(null)}<span>${kk&&kk.k==='roba'?(s.deu?`Robar ${s.deu}`:'Robar'):nm+' cartas'}</span></button>
      <div class="pila">${s.des.slice(-3).map((x,i,a)=>`<div style="transform:rotate(${(x.i*37)%17-8}deg)" ${i===a.length-1?`data-f="c${x.i}" class="arriba"`:''}>${carta(x)}</div>`).join('')}</div>
      <div class="sentido"><svg viewBox="0 0 40 40" ${s.dir<0?'style="transform:scaleX(-1)"':''} aria-hidden="true"><path d="M8 20a12 12 0 1 1 4 9" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M5 27l8 9 3-11z" fill="#fff"/></svg><b>Color: ${NC[s.col]}</b></div></div>
    ${u.sel!=null?`<div class="fila"><span>Elige color</span>${C.map((c,i)=>`<button class="colr" style="background:${c}" ${du({i:u.sel,c:i})} aria-label="${NC[i]}"></button>`).join('')}<button class="bt" ${du('no')}>Cancelar</button></div>`:''}
    ${kk&&kk.k==='pasa'?`<div class="fila"><span>Puedes echar la carta robada</span><button class="bt" ${dm(kk)}>Pasar</button></div>`:''}
    ${s.fase==='reto'&&u.puede?`<div class="fila"><button class="bt" ${dm({k:'acepta'})}>Robar 4</button><button class="bt pri" ${dm({k:'reto'})}>Desafiar</button></div>`:''}
    ${s.fase==='fin'?`<div class="restos">${s.man.map((h,p)=>`<div><b>${u.nom[p]}</b><span>${h.length?h.map(x=>carta(x,'mini')).join(''):'Sin cartas'}</span></div>`).join('')}</div>`
    :yo>=0?`<div class="mano-u" style="--n:${an}">${m.map(x=>`<button class="${ok.has(x.i)?'ok':''} ${u.sel===x.i?'sel':''}" data-f="c${x.i}" ${ok.has(x.i)?du({i:x.i}):'disabled'} aria-label="${nom(x)}">${carta(x)}</button>`).join('')}</div>
    ${s.canta&&u.puede&&m.length===2&&ok.size?`<div class="fila"><button class="btuno ${u.uno?'on':''}" ${du('uno')} aria-pressed="${!!u.uno}">${u.uno?'¡UNO cantado!':'¡UNO!'}</button></div>`:''}`:''}</div>`}
};
JUEGOS.uno._={carta,MAZO};
}
