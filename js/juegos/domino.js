{
const TODAS=[];for(let a=0;a<7;a++)for(let b=a;b<7;b++)TODAS.push(a+'-'+b);
const V=f=>f.split('-').map(Number),pts=f=>{const [a,b]=V(f);return a+b};
const ext=s=>s.mesa.length?[s.mesa[0].v[0],s.mesa[s.mesa.length-1].v[1]]:[null,null];
const eq=(s,p)=>s.par?p%2:p;
function reparte(s,primera){
  const m=baraja(TODAS.slice());s.man=rango(s.n).map(()=>m.splice(0,7));s.pozo=m;s.mesa=[];s.c0=0;s.pas=0;s.no=rango(s.n).map(()=>[]);s.fase='j';s.sal=null;s.ult=null;delete s.res;
  if(primera){const l=s.man.flatMap((h,p)=>h.map(f=>[f,p]));
    const [f,p]=mejores(l,([f])=>{const [a,b]=V(f);return a===b?100+a:a+b})[0];s.sal=f;s.t=s.ini=p;s.msg=`{${p}} sale con la ficha más alta`}
  else{if(!s.sale)s.t=s.ini=(s.ini+1)%s.n;s.msg=`Sale {${s.t}}`}
}
function cierra(s,g,cerrado){ // g: equipo o jugador ganador de la ronda, o -1
  const tot=s.man.map(h=>suma(h.map(pts)));
  if(g>=0){const pp=suma(tot.filter((_,p)=>eq(s,p)!==g));s.pts=s.pts.map((x,p)=>eq(s,p)===g?x+pp:x);s.res={g,pp}}
  const quien=g<0?'':s.par?`{${g}} y {${g+2}}`:`{${g}}`;
  s.msg=(cerrado?'Cierre. ':'')+(g<0?'Empate a puntos, nadie suma':`${quien} ${s.par?'ganan':'gana'} la ronda: +${s.res.pp} puntos`);
  s.fase='fin';
  const gan=rango(s.n).filter(p=>eq(s,p)===g);
  if(!s.meta){s.over={g:gan};return}
  const lim=rango(s.n).filter(p=>s.pts[p]>=s.meta);if(lim.length){s.over={g:gan};return}
  s.auto=6000;
}
const TONO=['','#22e6ff','#ffc53d','#2ee89a','#ff5fe0','#b08bff','#ff6f6f']; // un color por número
const mitad=(x,y,v,hor)=>PUNTOS[v].map(([a,b])=>{if(hor)[a,b]=[b,a];const X=(x+a*.245).toFixed(2),Y=(y+b*.245).toFixed(2);return `<circle cx="${X}" cy="${Y}" r=".125" fill="#07061a"/><circle cx="${X}" cy="${Y}" r=".1" fill="${TONO[v]}"/><circle cx="${(+X-.03).toFixed(2)}" cy="${(+Y-.035).toFixed(3)}" r=".032" fill="#fff" opacity=".9"/>`}).join('');
function pieza(h,clase='',k=''){ // h: dos mitades {x,y,v}
  const [a,b]=h,x=Math.min(a.x,b.x)-.5,y=Math.min(a.y,b.y)-.5,hor=a.y===b.y,mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
  const w=(hor?2:1)-.08,al=(hor?1:2)-.14;
  return `<g class="${clase}" ${k}><rect x="${x+.04}" y="${y+.12}" width="${w}" height="${al}" rx=".2" fill="#0a0820"/><rect x="${x+.04}" y="${y+.03}" width="${w}" height="${al}" rx=".2" fill="url(#gF)" stroke="#8f86ff" stroke-width=".045"/><path d="${hor?`M${mx} ${my-.27}v.52`:`M${mx-.27} ${my-.01}h.54`}" stroke="#fff" stroke-width=".04" stroke-linecap="round" opacity=".4"/>${mitad(a.x,a.y-.01,a.v,hor)}${mitad(b.x,b.y-.01,b.v,hor)}</g>`;
}
/* Coloca un brazo de la cadena en serpentina: hacia la derecha y, al llegar al borde, baja y vuelve.
   El brazo izquierdo es el mismo cálculo girado 180 grados. */
function brazo(f,borde,W){
  let x=borde,y=0,d=1,alto=borde===.5?1:.5;const r=[];
  for(const [c,l] of f){
    const dob=c===l,an=dob?1:2;
    if((x*d)+an>W){ // giro: ficha vertical bajo el extremo
      const cx=x-d*.5,y0=y+alto;r.push([{x:cx,y:y0+.5,v:c},{x:cx,y:y0+1.5,v:l}]);
      y=y0+1.5;d=-d;x=cx+d*.5;alto=.5;continue}
    if(dob){r.push([{x:x+d*.5,y:y-.5,v:c},{x:x+d*.5,y:y+.5,v:l}]);alto=1}
    else{r.push([{x:x+d*.5,y,v:c},{x:x+d*1.5,y,v:l}]);alto=.5}
    x+=d*an;
  }
  return r;
}
JUEGOS.domino={nombre:'Dominó',min:2,max:4,
  ops:[{k:'meta',t:'Partida',v:[[0,'Una ronda'],[50,'A 50 puntos'],[100,'A 100 puntos'],[200,'A 200 puntos']],d:100},{k:'sale',t:'Quién sale en cada ronda',v:[[0,'Por turno'],[1,'Quien ganó la anterior']],d:0},{k:'par',t:'Equipos (con 4 jugadores)',v:[[0,'Individual'],[1,'Por parejas']],d:0}],
  reglas:['Cada jugador recibe 7 fichas. En la primera ronda sale quien tiene el doble más alto. Después, la salida pasa al siguiente jugador o la tiene quien ganó, según elijáis.','En tu turno, coloca una ficha que coincida con uno de los extremos.','Si no puedes, roba del pozo hasta que puedas. Si no queda pozo, pasas.','La ronda termina cuando alguien se queda sin fichas o cuando nadie puede jugar. En un cierre gana quien tenga menos puntos en la mano.','El ganador suma los puntos de las fichas de sus rivales. Por parejas, tu compañero se sienta enfrente.','<b>Controles:</b> Toca una ficha para ponerla o arrástrala a la mesa. Si cabe en los dos lados, suéltala en el que quieras.'],
  oculto:s=>s.fase==='j',
  crea(n,o){const s={n,par:n===4&&!!o.par,meta:o.meta,sale:o.sale,pts:Array(n).fill(0)};reparte(s,true);return s},
  turnos:s=>s.fase==='j'?[s.t]:[],
  jugadas(s,p){const h=s.man[p].filter(Boolean),[a,b]=ext(s);
    if(a===null)return h.filter(f=>!s.sal||f===s.sal).map(f=>({f,e:1}));
    const r=[];for(const f of h){const v=V(f);if(v.includes(a))r.push({f,e:0});if(v.includes(b))r.push({f,e:1})}
    return r.length?r:s.pozo.length?[{k:'robar'}]:[{k:'pasa'}]},
  aplica(s,p,m){
    if(m.k==='robar'){s.man[p].push(s.pozo.pop());s.msg=`{${p}} roba del pozo`;s.no[p]=[...new Set([...s.no[p],...ext(s)])];return}
    if(m.k==='pasa'){s.no[p]=[...new Set([...s.no[p],...ext(s)])];s.msg=`{${p}} pasa`;s.pas++;
      if(s.pas>=s.n){const tot=s.man.map(h=>suma(h.map(pts))),q=s.par?2:s.n,e=rango(q).map(g=>suma(tot.filter((_,i)=>eq(s,i)===g))),mn=Math.min(...e),g=e.filter(x=>x===mn).length>1?-1:e.indexOf(mn);
        if(g>=0)s.t=s.par?(eq(s,s.t)===g?s.t:(s.t+1)%s.n):g;return cierra(s,g,true)}
      s.t=(p+1)%s.n;return}
    s.man[p].splice(s.man[p].indexOf(m.f),1);s.pas=0;s.sal=null;s.ult=m.f;s.msg=`{${p}} pone ${V(m.f).join('-')}`;
    let [a,b]=V(m.f);const [i,d]=ext(s);
    if(i===null)s.mesa=[{f:m.f,v:[a,b]}];
    else if(m.e===0){if(b!==i)[a,b]=[b,a];s.mesa.unshift({f:m.f,v:[a,b]});s.c0++}
    else{if(a!==d)[a,b]=[b,a];s.mesa.push({f:m.f,v:[a,b]})}
    if(!s.man[p].length)return cierra(s,eq(s,p),false);
    s.t=(p+1)%s.n},
  tic(s){delete s.auto;reparte(s,false)},
  vista(s,p){if(s.fase==='j')s.man=s.man.map((h,i)=>i===p?h:h.map(()=>null));s.pozo=s.pozo.map(()=>null);return s},
  solo(s,p){const l=this.jugadas(s,p);return l[0].k==='pasa'?l[0]:null},
  ia(s,p,nv){const l=this.jugadas(s,p);if(l[0].k)return l[0];if(!nv)return elige(l);
    const h=s.man[p],e=ext(s);
    return elige(mejores(l,m=>{const [a,b]=V(m.f);let v=a+b+(a===b?4:0);const rest=h.filter(f=>f!==m.f);
      let q=e.slice();if(e[0]===null)q=[a,b];else{const viejo=e[m.e];q[m.e]=a===viejo?b:a}
      v+=2*rest.filter(f=>V(f).some(x=>q.includes(x))).length;
      if(nv===2)for(let i=1;i<s.n;i++){const r=(p+i)%s.n,ene=eq(s,r)!==eq(s,p),cant=s.man[r].length;
        const bloq=q.filter(x=>s.no[r].includes(x)).length;v+=(ene?1:-1)*bloq*(i===1?6:2)*(cant<3?2:1)}
      return v}))},
  ui(u,v,s,yo){const l=this.jugadas(s,yo).filter(m=>m.f===v);
    if(!l.length)return;const e=ext(s);if(l.length===1||e[0]===e[1]){u.sel=null;return l[0]}u.sel=u.sel===v?null:v},
  info:(s,p)=>`${s.man[p].length} ${s.man[p].length===1?'ficha':'fichas'}${s.meta?` · ${s.pts[p]} p.`:''}`,
  pinta(s,yo,u){
    const l=u.puede&&yo>=0?this.jugadas(s,yo):[],puede=new Set(l.map(m=>m.f)),e=ext(s);let tab='<p class="vacio cadena">La mesa está vacía</p>';
    if(s.mesa.length){const c=s.mesa[s.c0],dob=c.v[0]===c.v[1],W=u.ancho<560?6.5:11,bo=dob?.5:1;
      const cen=dob?[{x:0,y:-.5,v:c.v[0]},{x:0,y:.5,v:c.v[1]}]:[{x:-.5,y:0,v:c.v[0]},{x:.5,y:0,v:c.v[1]}];
      const der=brazo(s.mesa.slice(s.c0+1).map(m=>m.v),bo,W),izq=brazo(s.mesa.slice(0,s.c0).reverse().map(m=>[m.v[1],m.v[0]]),bo,W).map(h=>h.map(q=>({x:-q.x,y:-q.y,v:q.v})));
      const todo=[...izq.slice().reverse(),cen,...der],P=todo.flat();
      const y0=Math.min(...P.map(q=>q.y))-1,y1=Math.max(...P.map(q=>q.y))+1;
      const alto=Math.max(y1-y0,W<8?7:6),my=(y0+y1)/2;
      tab=`<svg class="tab cadena" viewBox="${-W-.3} ${my-alto/2} ${2*W+.6} ${alto}">${todo.map((h,i)=>pieza(h,s.mesa[i].f===s.ult?'nuevo':'')).join('')}</svg>`}
    const vert=f=>{const [a,b]=V(f);return `<svg viewBox="-.5 -.5 1 2.06">${pieza([{x:0,y:0,v:a},{x:0,y:1,v:b}])}</svg>`};
    return `<div class="domi">${tab}
    ${u.sel?`<div class="fila"><span>¿Dónde la pones?</span><button class="bt" ${dm({f:u.sel,e:0})}>Izquierda, con el ${e[0]}</button><button class="bt" ${dm({f:u.sel,e:1})}>Derecha, con el ${e[1]}</button></div>`:''}
    ${l[0]&&l[0].k==='robar'?`<div class="fila"><button class="bt pri" ${dm(l[0])}>Robar del pozo (${s.pozo.length})</button></div>`:s.pozo.length&&s.fase==='j'?`<p class="nota">Pozo: ${s.pozo.length} fichas</p>`:''}
    ${s.fase==='fin'?`<div class="restos">${s.man.map((h,p)=>`<div><b>${u.nom[p]}</b><span>${h.length?h.map(f=>`<i class="fd">${vert(f)}</i>`).join(''):'Sin fichas'}</span></div>`).join('')}</div>`
    :yo>=0?`<div class="mano-d">${s.man[yo].map(f=>`<button class="fd ${puede.has(f)?'ok':''} ${u.sel===f?'sel':''}" ${puede.has(f)?du(f):'disabled'} aria-label="Ficha ${f.replace('-',' ')}">${vert(f)}</button>`).join('')}</div>`:''}</div>`}
};
JUEGOS.domino._={...JUEGOS.domino._,pieza};
}
