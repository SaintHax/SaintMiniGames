{
const L=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const gana=b=>L.find(([x,y,z])=>b[x]>=0&&b[x]===b[y]&&b[x]===b[z]);
const libres=b=>rango(9).filter(i=>b[i]<0);
const MEM=new Map();
function valor(b,t,p){const k=b.join()+t+p;let v=MEM.get(k);if(v===undefined)MEM.set(k,v=calcula(b,t,p));return v}
function calcula(b,t,p){ // t mueve; resultado desde el punto de vista de p
  if(gana(b))return t===p?-10-libres(b).length:10+libres(b).length;
  const l=libres(b);if(!l.length)return 0;
  const v=l.map(i=>{b[i]=t;const r=valor(b,1-t,p);b[i]=-1;return r});
  return t===p?Math.max(...v):Math.min(...v);
}
/* Equis y círculo macizos, 40x40 */
const marca=v=>{const c=COLORES[v],id=tinte(c),os=mezcla(hondo(c),'#0b0a12',.45);
  if(v)return `<svg viewBox="0 0 40 40"><circle cx="20" cy="22.500" r="10.500" fill="none" stroke="#000" stroke-width="7.500" opacity=".35"/><circle cx="20" cy="21.300" r="10.500" fill="none" stroke="${os}" stroke-width="7.500"/><circle cx="20" cy="19.500" r="10.500" fill="none" stroke="url(#${id})" stroke-width="7.500"/><path d="M8.300 15.200A12.500 12.500 0 0 1 19 7.100" fill="none" stroke="#fff" stroke-width="1.700" stroke-linecap="round" opacity=".7"/></svg>`;
  const X='M12.600 6.400L20 13.800l7.400-7.400a3.800 3.800 0 0 1 5.400 5.400L25.400 19.200l7.400 7.400a3.800 3.800 0 0 1-5.400 5.400L20 24.600l-7.400 7.400a3.800 3.800 0 0 1-5.400-5.400l7.400-7.400-7.400-7.400a3.800 3.800 0 0 1 5.400-5.400z';
  return `<svg viewBox="0 0 40 40"><path d="${X}" transform="translate(0 3.200)" fill="#000" opacity=".35"/><path d="${X}" transform="translate(0 1.900)" fill="${os}"/><path d="${X}" fill="url(#${id})"/><path d="M8.300 8.600a2.400 2.400 0 0 1 3.300-.6l7 7M28.200 7.800a2.400 2.400 0 0 1 3 .2" fill="none" stroke="#fff" stroke-width="1.500" stroke-linecap="round" opacity=".7"/></svg>`};
JUEGOS.tres={nombre:'Tres en raya',min:2,max:2,
  ops:[{k:'meta',t:'Partida',v:[[2,'Al mejor de 3'],[3,'Al mejor de 5']],d:2}],
  reglas:['Por turnos, cada jugador marca una casilla libre.','Gana quien ponga tres marcas seguidas en horizontal, vertical o diagonal.','Si se llena el tablero sin ninguna línea, es empate: la ronda se repite y no cuenta para nadie.','Gana la partida quien consiga antes <b>2 rondas</b> (al mejor de 3) o <b>3 rondas</b> (al mejor de 5). En cada ronda empieza uno distinto.'],
  crea:(n,o,ini)=>({b:Array(9).fill(-1),t:ini%2,ini:ini%2,ult:-1,pts:[0,0],meta:o.meta}),
  turnos:s=>[s.t],
  jugadas:s=>libres(s.b),
  aplica(s,p,m){s.b[m]=p;s.ult=m;const g=gana(s.b);
    s.msg='';
    if(g){s.lin=g;s.pts[p]++;s.msg=`Ronda para {${p}}`;if(s.pts[p]>=s.meta)s.over={g:[p]};else s.auto=1900}
    else if(!libres(s.b).length){s.msg='Empate: se repite la ronda';s.auto=1600}else s.t=1-p},
  tic(s){delete s.auto;delete s.lin;s.b=Array(9).fill(-1);s.ult=-1;s.msg='';s.ini=s.t=1-s.ini},
  info:(s,p)=>`${s.pts[p]} de ${s.meta}`,
  ia(s,p,nv){const l=libres(s.b);
    if(nv===2)return elige(mejores(l,i=>{s.b[i]=p;const v=valor(s.b,1-p,p);s.b[i]=-1;return v}));
    if(nv===1||azar(2))for(const q of [p,1-p])for(const i of l){s.b[i]=q;const g=gana(s.b);s.b[i]=-1;if(g)return i}
    return elige(l)},
  pinta:(s,yo,u)=>`<div class="tres">${s.b.map((v,i)=>`<button class="${i===s.ult?'nuevo ':''}${s.lin&&s.lin.includes(i)?'lin':''}" ${v<0&&u.puede?dm(i):'disabled'} aria-label="Casilla ${i+1}: ${v<0?'libre':v?'círculo':'equis'}">${v<0?'':marca(v)}</button>`).join('')}</div>`
};
JUEGOS.tres._={marca};
}
