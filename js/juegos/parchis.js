{
const SAL=[5,22,39,56],SEG=new Set([5,12,17,22,29,34,39,46,51,56,63,68]);
const COL=['#ffb61f','#2f8bff','#ff3b5c','#1fd18a'],CLA=['#4a3a1c','#1b3258','#4d1c2c','#173f35'],META=71;
const cas=(c,x)=>x>=0&&x<=63?(SAL[c]-1+x)%68+1:0; // casilla del circuito, 0 si no está en él
/* Rectángulo [x,y,ancho,alto] de cada casilla en un tablero de 22x22 */
function rect(k){
  if(k<=8)return [12,22-k,2,1];if(k<=16)return [5+k,12,1,2];if(k===17)return [21,10,1,2];if(k<=25)return [39-k,8,1,2];
  if(k<=33)return [12,33-k,2,1];if(k===34)return [10,0,2,1];if(k<=42)return [8,k-35,2,1];if(k<=50)return [50-k,8,1,2];
  if(k===51)return [0,10,1,2];if(k<=59)return [k-52,12,1,2];if(k<=67)return [8,k-46,2,1];return [10,21,2,1];
}
const pasillo=(c,h)=>[[10,21-h,2,1],[21-h,10,1,2],[10,h,2,1],[h,10,1,2]][c];
const CASA=[[18,18],[18,4],[4,4],[4,18]];
const FIN=[[11,13],[13,11],[11,9],[9,11]];
function sitio(c,x,i,dup){ // centro de la ficha i; dup: -1, 0 o 1 cuando comparten casilla
  if(x<0){const [a,b]=CASA[c];return [a+(i%2?1.3:-1.3),b+(i>1?1.3:-1.3)]}
  if(x===META){const [a,b]=FIN[c],o=(i-1.5)*.95;return c%2?[a,b+o]:[a+o,b]}
  const [a,b,w,h]=x<=63?rect(cas(c,x)):pasillo(c,x-63);
  return [a+w/2+(w>h?dup*.5:0),b+h/2+(h>w?dup*.5:0)];
}
const enCas=(s,k)=>{const r=[];s.f.forEach((h,p)=>h.forEach((x,i)=>{if(cas(s.col[p],x)===k)r.push([p,i])}));return r};
const mismo=(s,p,x)=>x>63?s.f[p].filter(y=>y===x).length:enCas(s,cas(s.col[p],x)).filter(([q])=>q===p).length;
function destino(s,p,i,n){ // -2 si no puede
  const x=s.f[p][i],c=s.col[p];if(x<0)return -2;const d=x+n;if(d>META)return -2;
  for(let k=x+1;k<=d&&k<META;k++){
    if(k>63){if(mismo(s,p,k)>1)return -2;continue}
    const o=enCas(s,cas(c,k));if(o.length>1&&(o[0][0]===o[1][0]||k===d))return -2;
  }
  return d;
}
function legales(s,p){
  const f=s.f[p],r=rango(4);
  if(!s.bono&&s.d===5&&f.includes(-1)&&mismo(s,p,0)<2)return [f.indexOf(-1)];
  let l=r.filter(i=>destino(s,p,i,s.n)>=0);
  if(!s.bono&&s.d===6){const b=l.filter(i=>f[i]<=63&&mismo(s,p,f[i])>1);if(b.length)l=b}
  return l;
}
function dup(s,p,i){const x=s.f[p][i];if(x<0||x===META)return 0;
  const o=x>63?rango(4).filter(j=>s.f[p][j]===x).map(j=>[p,j]):enCas(s,cas(s.col[p],x));
  return o.length<2?0:o[0][0]===p&&o[0][1]===i?-1:1}
function sigue(s){s.bono=false;s.fase='tira';if(s.d!==6||s.f[s.t].every(x=>x===META))pasa(s)}
function pasa(s){s.t=(s.t+1)%s.f.length;s.seis=0;s.fase='tira'}
function riesgo(s,p,x){ // rivales que podrían comer en x
  const k=cas(s.col[p],x);if(!k||SEG.has(k)||mismo(s,p,x)>1)return 0;let r=0;
  s.f.forEach((h,q)=>{if(q!==p)h.forEach(y=>{const c=s.col[q];for(let n=1;n<=7;n++)if(y>=0&&y+n<=63&&cas(c,y+n)===k){r+=n<7?1:.4;break}})});return r}
JUEGOS.parchis={nombre:'Parchís',min:2,max:4,
  ops:[{k:'dos',t:'Primer 5',v:[[0,'Saca una ficha'],[1,'Saca dos fichas']],d:0}],
  colores:n=>(n===2?[0,2]:rango(n)).map(c=>COL[c]),
  reglas:['Con un <b>5</b> sacas ficha de casa, y es obligatorio si puedes. Podéis elegir que el primer 5 saque dos fichas a la vez.','Con un <b>6</b> repites tirada. Si no te quedan fichas en casa, el 6 vale 7. Al tercer 6 seguido, la última ficha que moviste vuelve a casa, salvo que ya esté en el pasillo.','Caer sobre un rival en una casilla normal lo manda a casa y te da <b>20</b> casillas extra. En las casillas con círculo no se puede comer.','Dos fichas del mismo color en una casilla forman una barrera: nadie pasa. Si sacas un 6, debes abrir la tuya.','Para llegar a la meta hace falta el número exacto. Cada ficha que llega te da <b>10</b> casillas extra.','Gana quien meta antes sus cuatro fichas.'],
  crea:(n,o,ini)=>({f:rango(n).map(()=>[-1,-1,-1,-1]),col:n===2?[0,2]:rango(n),t:ini%n,fase:'tira',d:0,n:0,seis:0,bono:false,um:rango(n).map(()=>-1),dos:o.dos?rango(n).map(()=>1):null}),
  turnos:s=>[s.t],
  jugadas:(s,p)=>s.fase==='tira'?['tira']:legales(s,p),
  aplica(s,p,m){
    if(m==='tira'){
      const d=s.d=1+azar(6);s.qd=p;s.msg=`{${p}} saca un ${d}`;s.nt=(s.nt||0)+1;
      if(d===6&&++s.seis===3){const i=s.um[p];if(i>=0&&s.f[p][i]>=0&&s.f[p][i]<=63){s.f[p][i]=-1;s.msg=`Tercer 6 de {${p}}: su última ficha vuelve a casa`}else s.msg=`Tercer 6 de {${p}}: pierde el turno`;return pasa(s)}
      s.n=d===6&&!s.f[p].includes(-1)?7:d;s.bono=false;s.fase='mueve';
      if(!legales(s,p).length){s.msg+=' y no puede mover';sigue(s)}
      return}
    const i=m,c=s.col[p],de=s.f[p][i];let a,bono=0;s.um[p]=i;s.msg='';
    const camino=[sitio(c,de,i,dup(s,p,i))];
    if(de<0){a=0;s.msg=`{${p}} saca ficha`;
      const o=enCas(s,SAL[c]);if(o.length>1){const [q,j]=o.filter(([q])=>q!==p).pop();s.f[q][j]=-1;bono=20;s.msg=`{${p}} come a {${q}} al salir. Cuenta 20`}}
    else{a=destino(s,p,i,s.n);for(let k=de+1;k<a;k++)camino.push(sitio(c,k,i,0));
      const k=cas(c,a);if(k&&!SEG.has(k)){const r=enCas(s,k).find(([q])=>q!==p);if(r){s.f[r[0]][r[1]]=-1;bono=20;s.msg=`{${p}} come a {${r[0]}}. Cuenta 20`}}
      if(a===META){bono=10;s.msg=`{${p}} llega a la meta. Cuenta 10`}}
    s.f[p][i]=a;if(de<0&&s.dos&&s.dos[p]){s.dos[p]=0;const j=s.f[p].indexOf(-1);if(enCas(s,SAL[c]).length<2){s.f[p][j]=0;s.msg=s.msg||'';s.msg=`{${p}} saca dos fichas`+(bono?'. '+s.msg:'')}}
    camino.push(sitio(c,a,i,dup(s,p,i)));mueveFx(s,`f${p}-${i}`,camino);
    if(s.f[p].every(x=>x===META)){s.over={g:[p]};return}
    if(bono){s.n=bono;s.bono=true;s.fase='mueve';if(legales(s,p).length)return;s.msg+=', pero no puede moverlas'}
    sigue(s)},
  solo(s,p){if(s.fase!=='mueve')return null;const l=legales(s,p);return l.length===1||l.every(i=>s.f[p][i]===s.f[p][l[0]])?l[0]:null},
  ia(s,p,nv){if(s.fase==='tira')return 'tira';const l=legales(s,p);if(!nv)return elige(l);
    return elige(mejores(l,i=>{const de=s.f[p][i],c=s.col[p];if(de<0)return 100;const a=destino(s,p,i,s.n),k=cas(c,a);let v=a*.12;
      if(a===META)v+=45;if(k&&!SEG.has(k)&&enCas(s,k).some(([q])=>q!==p))v+=60;
      if(a>63&&de<=63)v+=14;if(k&&SEG.has(k))v+=8;
      const x0=riesgo(s,p,de)*(8+de*.35),barr=de<=63&&mismo(s,p,de)>1;s.f[p][i]=a;
      const x1=riesgo(s,p,a)*(8+a*.35);if(k&&mismo(s,p,a)>1)v+=6;
      if(nv===2&&barr)v-=5+riesgo(s,p,de)*(8+de*.35);
      s.f[p][i]=de;return v+x0-x1*(nv===2?1.1:.6)}))},
  info:(s,p)=>`${s.f[p].filter(x=>x===META).length} de 4 en meta`,
  pinta(s,yo,u){
    const l=u.puede&&s.fase==='mueve'?legales(s,yo):[];
    const G=c=>`url(#${tinte(c)})`,R=([x,y,w,h],f,b)=>`<rect x="${x+.05}" y="${y+.05}" width="${w-.1}" height="${h-.1}" rx=".2" fill="${f}" stroke="${b}" stroke-width=".045"/>`;
    const EST='M0-.4L.11-.14.39-.12.17.06.24.33 0 .18-.24.33-.17.06-.39-.12-.11-.14z';
    const casillas=rango(68).map(i=>{const k=i+1,q=rect(k),sa=SAL.indexOf(k),en=[68,17,34,51].indexOf(k),mx=q[0]+q[2]/2,my=q[1]+q[3]/2,seg=SEG.has(k);
      return R(q,sa>=0?G(COL[sa]):en>=0?mezcla(COL[en],'#120e30',.5):seg?'#4a429c':'#2a2560',sa>=0?'#ffffff80':seg?'#9a90ff':'#4b44a0')+(seg?`<path d="${EST}" transform="translate(${mx} ${my})" fill="#fff" opacity="${sa>=0?1:.85}"/>`:`<text x="${mx}" y="${my+.17}" font-size=".48" text-anchor="middle" fill="#b9b3f0">${k}</text>`)}).join('');
    const pas=rango(4).map(c=>rango(7).map(h=>R(pasillo(c,h+1),G(COL[c]),'#ffffff66')).join('')).join('');
    const casa=CASA.map(([x,y],c)=>`<rect x="${x-3.75}" y="${y-3.6}" width="7.5" height="7.5" rx="1.300" fill="${mezcla(hondo(COL[c]),'#0b0a12',.5)}"/><rect x="${x-3.75}" y="${y-3.75}" width="7.5" height="7.5" rx="1.300" fill="${G(COL[c])}"/><rect x="${x-3.65}" y="${y-3.65}" width="7.300" height="7.300" rx="1.200" fill="none" stroke="#fff" stroke-width=".08" opacity=".4"/><rect x="${x-2.750}" y="${y-2.850}" width="5.500" height="5.800" rx="1.100" fill="#120e30" opacity=".82"/>${[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>`<circle cx="${x+a*1.300}" cy="${y+b*1.300+.5}" r=".98" fill="${mezcla(COL[c],'#120e30',.68)}" stroke="${COL[c]}" stroke-width=".07"/>`).join('')}`).join('');
    const orden=s.f.flatMap((h,p)=>h.map((x,i)=>[p,i])).sort((a,b)=>(a[0]===yo)-(b[0]===yo));
    return `<div class="conDado"><svg class="tab parchis" viewBox="-.4 -.4 22.8 22.8"><rect x="-.3" y="-.3" width="22.600" height="22.600" rx="1.500" fill="url(#gN)" stroke="url(#gT)" stroke-width=".12"/>${casa}${casillas}${pas}
    ${['M8 14h6l-3-3z','M14 14V8l-3 3z','M8 8h6l-3 3z','M8 8v6l3-3z'].map((d,c)=>`<path d="${d}" fill="${G(COL[c])}" stroke="#120e30" stroke-width=".08" stroke-linejoin="round"/>`).join('')}<circle cx="11" cy="11" r="1.050" fill="#120e30" stroke="url(#gO)" stroke-width=".1"/><g transform="translate(11 11.150) scale(.038)" fill="url(#gO)">${CORONA}</g>
    ${orden.map(([p,i])=>{const [x,y]=sitio(s.col[p],s.f[p][i],i,dup(s,p,i)),ok=p===yo&&l.includes(i);return ficha(`f${p}-${i}`,x,y,COL[s.col[p]],s.f[p][i]<0?.95:.6,ok?'ok':'',ok?dm(i)+` tabindex="0" role="button" aria-label="Mover ficha ${i+1}"`:'')}).join('')}</svg>
    <div class="zdado">${u.puede&&s.fase==='tira'?`<button class="tirar" ${dm('tira')}>${dado(s.d,s.qd>=0?u.col[s.qd]:undefined)}<span>Tirar el dado</span></button>`:`<div class="tirar ${u.nuevoDado?'gira':''}">${dado(s.d,s.qd>=0?u.col[s.qd]:undefined)}<span>${l.length?`Mueve ${s.n}`:''}</span></div>`}</div></div>`}
};
/* Para las pruebas automáticas */
JUEGOS.parchis._=({legales,cas,sitio,rect,destino});
}
