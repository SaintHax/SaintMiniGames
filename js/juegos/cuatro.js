{
const L=[];
for(let r=0;r<6;r++)for(let c=0;c<7;c++)for(const [a,b] of [[0,1],[1,0],[1,1],[1,-1]])
  if(r+3*a<6&&c+3*b<7&&c+3*b>=0)L.push(rango(4).map(k=>(r+k*a)*7+c+k*b));
const POR=rango(42).map(i=>L.filter(l=>l.includes(i)));
const ORDEN=[3,2,4,1,5,0,6];
const cae=(b,c)=>{for(let r=5;r>=0;r--)if(b[r*7+c]<0)return r*7+c;return -1};
const linea=(b,i)=>POR[i].find(l=>l.every(j=>b[j]===b[i]));
const PESO=[0,1,8,40,0];
function nota(b,p){let v=0;for(const l of L){let a=0,e=0;for(const i of l){if(b[i]===p)a++;else if(b[i]>=0)e++}if(!e)v+=PESO[a];else if(!a)v-=PESO[e]}
  for(let r=0;r<6;r++){const x=b[r*7+3];if(x===p)v+=3;else if(x>=0)v-=3}return v}
function busca(b,p,prof,al,be){
  if(!prof)return nota(b,p);let hay=false;
  for(const c of ORDEN){const i=cae(b,c);if(i<0)continue;hay=true;b[i]=p;
    const v=linea(b,i)?10000+prof:-busca(b,1-p,prof-1,-be,-al);b[i]=-1;
    if(v>al)al=v;if(al>=be)break}
  return hay?al:0;
}
JUEGOS.cuatro={nombre:'Conecta 4',min:2,max:2,
  reglas:['Por turnos, deja caer una ficha en una de las siete columnas.','Gana quien junte cuatro fichas seguidas en horizontal, vertical o diagonal.','Si se llena el tablero, es empate.'],
  crea:(n,o,ini)=>({b:Array(42).fill(-1),t:ini%2,ult:-1}),
  turnos:s=>[s.t],
  jugadas:s=>rango(7).filter(c=>s.b[c]<0),
  aplica(s,p,c){const i=cae(s.b,c);s.b[i]=p;s.ult=i;const g=linea(s.b,i);
    if(g){s.lin=g;s.over={g:[p]}}else if(s.b.every(x=>x>=0))s.over={g:[]};else s.t=1-p},
  ia(s,p,nv){const l=this.jugadas(s),pr=[1,3,7][nv];
    if(nv===0&&azar(4)===0)return elige(l);
    return elige(mejores(l,c=>{const i=cae(s.b,c);s.b[i]=p;const v=linea(s.b,i)?1e5:-busca(s.b,1-p,pr-1,-1e6,1e6);s.b[i]=-1;return v}))},
  info:(s,p)=>{const n=21-s.b.filter(v=>v===p).length;return n===1?'1 ficha':n+' fichas'},
  pinta(s,yo,u){const col=COLORES,y=i=>Math.floor(i/7)*10+5,x=i=>i%7*10+5;
    return `<svg class="cuatro tab" viewBox="-2 -9 74 73"><defs><mask id="agu"><rect x="-2" y="-2" width="74" height="64" rx="4" fill="#fff"/>${rango(42).map(i=>`<circle cx="${x(i)}" cy="${y(i)}" r="4"/>`).join('')}</mask></defs>
    <path d="M1 58l-3 6h8v-6zM69 58l3 6h-8v-6z" fill="#4c22a8"/><rect x="0" y="0" width="70" height="60" fill="#0b0a20"/>
    ${s.b.map((v,i)=>v<0?'':`<g class="${i===s.ult?'cae':''}" style="--y:${-y(i)-6}px"><g transform="translate(${x(i)} ${y(i)}) scale(.0935)">${disco(col[v],{canto:0})}</g></g>`).join('')}
    <g mask="url(#agu)"><rect x="-2" y="-2" width="74" height="64" rx="4" fill="url(#gP)"/></g>
    <rect x="-1.8" y="-1.8" width="73.600" height="63.600" rx="4" fill="none" stroke="url(#gT)" stroke-width=".5"/>${rango(42).map(i=>`<circle cx="${x(i)}" cy="${y(i)}" r="4.050" fill="none" stroke="#1a1050" stroke-width=".7" opacity=".7"/><path d="M${x(i)-3.1} ${y(i)+3.1}A4.400 4.400 0 0 0 ${x(i)+3.1} ${y(i)+3.1}" fill="none" stroke="#d9c8ff" stroke-width=".3" opacity=".7"/>`).join('')}
    ${s.lin?s.lin.map(i=>`<circle class="lin" cx="${x(i)}" cy="${y(i)}" r="4.1" fill="none" stroke="#fff" stroke-width="1.1"/>`).join(''):''}
    ${u.puede?this.jugadas(s).map(c=>`<g class="col" ${dm(c)} tabindex="0" role="button" aria-label="Columna ${c+1}"><rect x="${c*10}" y="-9" width="10" height="71" fill="transparent"/><g class="pre" transform="translate(${c*10+5} -4.6) scale(.084)">${disco(col[yo],{canto:0})}</g></g>`).join(''):''}</svg>`}
};
}
