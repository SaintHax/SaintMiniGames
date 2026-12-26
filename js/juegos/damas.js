{
/* b: 0 vacía, 1 peón y 2 dama del jugador 0 (abajo); negativos, del jugador 1. */
const D=[[-1,-1],[-1,1],[1,-1],[1,1]];
const en=(r,c)=>r>=0&&r<8&&c>=0&&c<8;
const signo=p=>p?-1:1;
function capturas(b,i,sg,out){
  const pz=b[i],dama=Math.abs(pz)===2;b[i]=0;
  const sigue=(pos,d,x)=>{let hubo=false;const r0=pos>>3,c0=pos&7;
    for(const [dr,dc] of D){if(!dama&&dr!==-sg)continue;
      let r=r0+dr,c=c0+dc;if(dama)while(en(r,c)&&!b[r*8+c]){r+=dr;c+=dc}
      if(!en(r,c))continue;const m=r*8+c;if(b[m]*sg>=0||x.includes(m))continue;
      r+=dr;c+=dc;
      while(en(r,c)&&!b[r*8+c]){hubo=true;sigue(r*8+c,[...d,r*8+c],[...x,m]);if(!dama)break;r+=dr;c+=dc}
    }
    if(!hubo&&x.length)out.push({d,x});
  };
  sigue(i,[i],[]);b[i]=pz;
}
function jug(b,p){
  const sg=signo(p),cap=[],mov=[];
  for(let i=0;i<64;i++)if(b[i]*sg>0)capturas(b,i,sg,cap);
  if(cap.length){const n=Math.max(...cap.map(m=>m.x.length));let l=cap.filter(m=>m.x.length===n);
    const q=m=>m.x.filter(j=>Math.abs(b[j])===2).length,k=Math.max(...l.map(q));return l.filter(m=>q(m)===k)}
  for(let i=0;i<64;i++)if(b[i]*sg>0){const dama=Math.abs(b[i])===2;
    for(const [dr,dc] of D){if(!dama&&dr!==-sg)continue;let r=(i>>3)+dr,c=(i&7)+dc;
      while(en(r,c)&&!b[r*8+c]){mov.push({d:[i,r*8+c],x:[]});if(!dama)break;r+=dr;c+=dc}}}
  return mov;
}
function hace(b,m){const z=m.d[0],f=m.d[m.d.length-1];let v=b[z];b[z]=0;for(const j of m.x)b[j]=0;
  if(v===1&&f<8)v=2;if(v===-1&&f>55)v=-2;b[f]=v}
function nota(b,p){let v=0;for(let i=0;i<64;i++){const x=b[i];if(!x)continue;const r=i>>3,c=i&7;
  v+=x===1?100+(7-r)*4+(r===7?8:0)+(c>1&&c<6?2:0):x===-1?-100-r*4-(r===0?8:0)-(c>1&&c<6?2:0):x>0?330:-330}return v*signo(p)}
let tope=0;
function busca(b,p,prof,al,be,ext){
  if(Date.now()>tope)throw 0;
  const l=jug(b,p);if(!l.length)return -9000-prof;
  if(prof<=0&&(!l[0].x.length||ext<=0))return nota(b,p);
  for(const m of l){const c=b.slice();hace(c,m);const v=-busca(c,1-p,prof-1,-be,-al,prof<=0?ext-1:ext);if(v>al)al=v;if(al>=be)break}
  return al;
}
JUEGOS.damas={nombre:'Damas',min:2,max:2,
  reglas:['Los peones avanzan una casilla en diagonal y comen saltando hacia delante.','<b>Comer es obligatorio.</b> Si hay varias opciones, debes comer el mayor número de piezas y, a igualdad, las de más valor.','El peón que llega al fondo se convierte en dama. La dama recorre toda la diagonal, en cualquier sentido.','Pierde quien se queda sin piezas o sin movimientos. Es empate si la misma posición se repite tres veces, tras 12 jugadas de cada uno en un final de tres damas o menos contra una, o tras 20 de cada uno sin comer ni mover peones.','Como en las damas españolas, se juega en las casillas claras y la diagonal larga queda a tu derecha.','Para mover: toca tu pieza y luego la casilla de destino. En una captura múltiple, toca cada salto.','<b>Controles:</b> Toca una pieza y después la casilla, o arrástrala.'],
  crea:(n,o,ini)=>({b:rango(64).map(i=>((i>>3)+(i&7))%2?0:i<24?-1:i>39?1:0),t:ini%2,q:0,rep:{},fin:0,ult:[],k:rango(64)}),
  turnos:s=>[s.t],
  jugadas:(s,p)=>jug(s.b,p),
  aplica(s,p,m){const f=m.d[m.d.length-1],peon=Math.abs(s.b[m.d[0]])===1;
    hace(s.b,m);s.ult=m.d;
    [s.k[f],s.k[m.d[0]]]=[s.k[m.d[0]],s.k[f]]; // identidad de la pieza, para animarla
    s.q=m.x.length||peon?0:s.q+1;
    s.msg=m.x.length?`{${p}} come ${m.x.length===1?'una pieza':m.x.length+' piezas'}`:'';
    if(!s.q)s.rep={};const cl=p+s.b.join(''),bl=s.b.filter(x=>x>0),ne=s.b.filter(x=>x<0);s.rep[cl]=(s.rep[cl]||0)+1;
    const fi=s.b.every(x=>Math.abs(x)!==1)&&Math.min(bl.length,ne.length)===1&&Math.max(bl.length,ne.length)<4;s.fin=fi?s.fin+1:0;
    const tab=s.rep[cl]>2?'posición repetida tres veces':s.fin>=24?'final de damas sin resolver':s.q>=40?'20 jugadas sin comer ni mover peones':'';
    if(!jug(s.b,1-p).length)s.over={g:[p]};else if(tab){s.msg='Tablas: '+tab;s.over={g:[]}}else s.t=1-p},
  ia(s,p,nv){const l=jug(s.b,p);if(l.length===1)return l[0];
    if(nv===0&&azar(3)===0)return elige(l);
    const max=[1,3,12][nv];tope=Date.now()+350;let mejor=elige(l);
    try{for(let pr=1;pr<=max;pr++){
      const v=baraja(l.slice()).map(m=>{const c=s.b.slice();hace(c,m);return [m,-busca(c,1-p,pr-1,-1e6,1e6,4)]});
      mejor=mejores(v,x=>x[1])[0][0];if(Math.max(...v.map(x=>x[1]))>8000)break}}catch(e){if(e!==0)throw e}
    return mejor},
  ui(u,i,s,yo){const l=jug(s.b,yo),cam=[...(u.cam||[]),i];
    const sig=l.filter(m=>cam.every((x,k)=>m.d[k]===x));
    if(sig.length){const fin=sig.find(m=>m.d.length===cam.length);if(fin&&cam.length>1){u.cam=null;return fin}u.cam=cam}
    else u.cam=l.some(m=>m.d[0]===i)?[i]:null},
  pinta(s,yo,u){const l=u.puede?jug(s.b,yo):[],cam=u.cam||[],sig=cam.length?l.filter(m=>cam.every((x,k)=>m.d[k]===x)):[];
    const des=new Set(sig.map(m=>m.d[cam.length])),mov=new Set(l.map(m=>m.d[0]));
    const orden=u.giro?rango(64).reverse():rango(64);
    return `<div class="damas">${orden.map(i=>{const v=s.b[i],osc=((i>>3)+(i&7))%2,clic=u.puede&&(des.has(i)||mov.has(i));
      return `<${clic?'button':'div'} class="${osc?'o':'c'} ${s.ult.includes(i)?'ult':''} ${cam.includes(i)?'sel':''} ${des.has(i)?'des':''}" ${clic?du(i):''} ${clic?`aria-label="Casilla ${'abcdefgh'[i&7]}${8-(i>>3)}"`:''}>${v?`<span class="pz ${v>0?'bl':'ne'} ${mov.has(i)&&!cam.length?'mov':''}" data-f="d${s.k[i]}"><svg viewBox="-50 -52 100 104">${disco(COLORES[v>0?0:1],{dama:Math.abs(v)===2})}</svg></span>`:''}</${clic?'button':'div'}>`}).join('')}</div>`},
  info:(s,p)=>s.b.filter(x=>x*signo(p)>0).length+' piezas'
};
}
