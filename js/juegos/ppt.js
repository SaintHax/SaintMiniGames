{
const N=['Piedra','Papel','Tijera'];
const vence=(a,b)=>(a-b+3)%3===1;
/* Los tres elementos sobre un lienzo de 100x100 */
const CARAS=[['9 50 20 27 40 34 30 55','#6f86ab'],['20 27 41 12 58 19 40 34','#b9cbe2'],['58 19 76 21 70 41 40 34','#98a9cc'],['76 21 92 44 70 41','#6d6f9f'],['92 44 95 68 74 66 70 41','#544c80'],['95 68 82 86 74 66','#3a2f5c'],['82 86 47 90 52 69 74 66','#2c2648'],['47 90 17 85 26 71 52 69','#2b2c4c'],['17 85 5 68 26 71','#33415f'],['5 68 9 50 30 55 26 71','#4b6284'],['40 34 70 41 74 66 52 69 26 71 30 55','#757da6']];
const tij=(col,cl,os)=>`<g transform="rotate(40 27 77)"><ellipse cx="27" cy="77" rx="10.500" ry="14" stroke="${os}" stroke-width="10.500"/></g><path d="M47 47L56 55L42 67L32 66z" fill="${col}" stroke="${os}" stroke-width="5"/><path d="M47 47L56 55L42 67L32 66z" fill="${col}" stroke="${col}" stroke-width="2"/><g transform="rotate(40 27 77)"><ellipse cx="27" cy="77" rx="10.500" ry="14" stroke="${col}" stroke-width="7.500"/><path d="M17 74A10.500 14 0 0 1 25 62.600" stroke="${cl}" stroke-width="2.200"/></g><path d="M73 3C79 22 72 41 58 58L43 50z" fill="url(#gS)" stroke="#0b0a12" stroke-width="2.400"/><path d="M71.500 9L47.500 49.500L44.500 49.500z" fill="#fff" opacity=".9"/><path d="M73.500 10C76 26 69 41 57 55" stroke="#4d5688" stroke-width="1.500" opacity=".7"/>`;
const ELEM=[
 `<ellipse cx="51" cy="89" rx="44" ry="6" fill="#000" opacity=".4"/>${CARAS.map(([p,c])=>`<polygon points="${p}" fill="${c}" stroke="${c}" stroke-width=".9"/>`).join('')}<path d="M20 27L40 34L58 19M40 34L70 41L76 21M70 41L92 44M70 41L74 66L95 68M74 66L82 86M74 66L52 69L47 90M52 69L26 71L17 85M26 71L5 68M26 71L30 55L9 50M30 55L40 34" stroke="#f0f5ff" stroke-width="1" opacity=".3"/><path d="M47 41l5 8-4 6 7 7M81 31l-3 7M14 60l7 3M62 78l6-3" stroke="#17142a" stroke-width="1.900" opacity=".6"/><path d="M24 26.500L40 15.500" stroke="#fff" stroke-width="2.600" opacity=".85"/><g fill="#17142a" opacity=".42"><circle cx="45" cy="24" r="1.700"/><circle cx="52" cy="27" r="1"/><circle cx="36" cy="49" r="1.400"/><circle cx="62" cy="52" r="1.700"/><circle cx="59" cy="60" r="1"/><circle cx="25" cy="39" r="1.400"/><circle cx="38" cy="79" r="1.500"/><circle cx="83" cy="55" r="1.500"/><circle cx="67" cy="29" r="1.200"/></g><path d="M9 50L20 27 41 12 58 19 76 21 92 44 95 68 82 86 47 90 17 85 5 68z" stroke="url(#gM)" stroke-width="3"/>`,
 `<g transform="rotate(-6 50 50)"><path d="M27 17H70L85 32V88C73 95 64 82 49 89 40 93 32 93 27 90z" fill="#000" opacity=".4"/><path d="M20 10H64L80 26V83C68 90 59 77 44 84 35 88 26 88 20 85z" fill="url(#gH)"/><path d="M20 76C32 82 42 74 54 75 64 76 71 80 80 75V83C68 90 59 77 44 84 35 88 26 88 20 85z" fill="#8f8bcf" opacity=".5"/><path d="M29 11V85" stroke="#ff2bd6" stroke-width="1.300" opacity=".55"/><path d="M35 30H57M35 40H72M35 50H72M35 60H72M35 70H59" stroke="#4a4f8c" stroke-width="2.800" opacity=".8"/><path d="M35 21H52" stroke="#00a9c9" stroke-width="3.600"/><path d="M64 10C66 17 66 22 64 27 70 25 75 25 80 26z" fill="#b7b4e8"/><path d="M64 27C70 25 75 25 80 26" stroke="#7773b8" stroke-width="1.400"/><path d="M20 10H64L80 26V83C68 90 59 77 44 84 35 88 26 88 20 85z" stroke="url(#gM)" stroke-width="3"/></g>`,
 `<g transform="matrix(-1 0 0 1 100 0)">${tij('#ff2bd6','#ffc2f3','#4d0b42')}</g>${tij('#00d9f5','#d4fbff','#06414d')}<circle cx="50" cy="50" r="6" fill="#0b0a12"/><circle cx="50" cy="50" r="4.400" fill="#e6e9ff"/><path d="M47.600 52.400L52.400 47.600" stroke="#3a4274" stroke-width="1.600"/>`];
const traza=j=>ELEM[j];
const mano=j=>`<svg viewBox="0 0 100 100" class="mano" role="img" aria-label="${N[j]}"><g fill="none" stroke-linecap="round" stroke-linejoin="round">${traza(j)}</g></svg>`;
JUEGOS.ppt={nombre:'Piedra, papel o tijera',min:2,max:2,
  ops:[{k:'meta',t:'Partida',v:[[2,'Al mejor de 3'],[3,'Al mejor de 5']],d:2}],
  reglas:['Los dos eligen en secreto y a la vez.','La piedra rompe la tijera, la tijera corta el papel y el papel envuelve la piedra.','Los empates se repiten. Gana quien llegue antes a las victorias necesarias.','En el mismo dispositivo, el juego os avisa para que cada uno elija sin que mire el otro.'],
  oculto:s=>!s.auto&&!s.over,
  crea:(n,o)=>({e:[-1,-1],pts:[0,0],meta:o.meta,h:[]}),
  turnos:s=>s.auto?[]:[0,1].filter(p=>s.e[p]===-1),
  jugadas:()=>[0,1,2],
  aplica(s,p,m){s.e[p]=m;if(s.e[1-p]===-1)return;
    const [a,b]=s.e;s.h.push([a,b]);
    if(a===b)s.msg=`Empate: ${N[a].toLowerCase()} los dos`;
    else{const g=vence(a,b)?0:1;s.pts[g]++;s.gr=g;s.msg=`${N[s.e[g]]} gana a ${N[s.e[1-g]].toLowerCase()}. Punto para {${g}}`;if(s.pts[g]>=s.meta){s.over={g:[g]};return}}
    s.auto=2300},
  tic(s){delete s.auto;delete s.gr;s.e=[-1,-1];s.msg=''},
  vista(s,p){if(!s.auto&&!s.over)s.e=s.e.map((x,i)=>i===p||x===-1?x:-2);return s},
  ia(s,p,nv){const h=s.h.map(x=>x[1-p]);if(!nv||!h.length||azar(4)===0)return azar(3);
    const c=[0,0,0];
    if(nv===2)for(let i=1;i<h.length;i++)if(h[i-1]===h[h.length-1])c[h[i]]+=2; // qué suele sacar después de lo último
    h.forEach(x=>c[x]++);
    return (elige(mejores([0,1,2],i=>c[i]))+1)%3},
  _:{traza},
  info:(s,p)=>`${s.pts[p]} de ${s.meta}`,
  pinta(s,yo,u){const fin=s.auto||s.over,eu=yo<0?0:yo,lado=p=>`<div class="lado ${fin&&s.gr===p?'gana':''}"><b>${u.nom[p]}</b><div class="caja">${s.e[p]>=0&&(fin||p===yo)?mano(s.e[p]):s.e[p]===-1?`<span class="pensando">${[0,1,2].map(mano).join('')}</span>`:'<svg class="mano" viewBox="0 0 100 100" role="img" aria-label="Ya ha elegido"><rect x="22" y="8" width="56" height="84" rx="11" fill="url(#gD)" stroke="url(#gM)" stroke-width="3"/><g transform="translate(50 53)" fill="url(#gT)">'+CORONA+'</g></svg>'}</div></div>`;
    return `<div class="ppt"><div class="duelo">${lado(eu)}<i>VS</i>${lado(1-eu)}</div>
    ${!fin&&u.puede?`<div class="manos">${[0,1,2].map(j=>`<button ${dm(j)}>${mano(j)}<span>${N[j]}</span></button>`).join('')}</div>`:''}
    ${s.h.length?`<p class="hist">Rondas: ${s.h.slice(-9).map(h=>{const e=h[0]===h[1]?-1:vence(h[0],h[1])?0:1;return `<span style="background:${e<0?'#ffffff40':u.col[e]}" title="${N[h[0]]} contra ${N[h[1]].toLowerCase()}"></span>`}).join('')}</p>`:''}</div>`}
};
}
