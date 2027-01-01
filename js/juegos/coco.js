/* Cocodrilo: 12 dientes, uno hace que cierre la boca. El diente peligroso solo lo sabe quien lleva la partida. */
{
const ND=12,MORDISCO=2300;
/* Los dientes van sobre media elipse, a la misma distancia unos de otros; los de delante se ven más grandes */
const SITIO=(()=>{const P=rango(401).map(i=>{const a=(6+168*i/400)*Math.PI/180;return [120-79*Math.cos(a),104+90*Math.sin(a)]}),L=[0];
  for(let i=1;i<P.length;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
  return rango(ND).map(k=>{const q=L[400]*k/(ND-1);let i=L.findIndex(x=>x>=q-1e-6);const [x,y]=P[i];return {x:+x.toFixed(1),y:+y.toFixed(1),k:+(.84+.3*(y-104)/90).toFixed(3)}})})();
const V='#2ee89a';
/* id: prefijo de los degradados, para que la portada y la mesa no compartan ninguno */
const dibujo=(id,diente,zonas='')=>{const gr=(n,x,a)=>`<linearGradient id="${id+n}" ${x}>${a.map(([o,c])=>`<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`,ab='x1="0" y1="0" x2="0" y2="1"',u=n=>`url(#${id+n})`,
  ojo=x=>`<g transform="translate(${x} 36)"><path d="M-25 24C-29-4-16-24 0-24S29-4 25 24z" fill="${u('p')}"/><path d="M-18-11C-12-20-6-22 1-22" fill="none" stroke="#c9ffe9" stroke-width="2.200" stroke-linecap="round" opacity=".75"/><ellipse cy="2" rx="16" ry="14.500" fill="#04181f"/><g class="iris"><ellipse cy="2" rx="13.500" ry="12" fill="${u('o')}"/><path d="M0-9C3.800-4 3.800 8 0 13-3.800 8-3.800-4 0-9z" fill="#0b0a12"/><circle cx="-5" cy="-2.500" r="2.400" fill="#fff"/></g></g>`,
  parpado=(x,l)=>`<g transform="translate(${x} 36) scale(${l} 1)"><path class="parp" d="M-18-14C-13-24 13-24 18-14L18-1 -17-8z" fill="${u('v')}"/><path class="parp" d="M-17-8L18-1" stroke="#04302f" stroke-width="2.400" stroke-linecap="round"/></g>`,
  puas=(y,l)=>l.map(([x,h])=>`<path d="M${x-9} ${y+8}L${x} ${y-h} ${x+9} ${y+8}z" fill="${u('q')}" stroke="#04302f" stroke-width="1" stroke-linejoin="round"/>`).join('');
 return `<defs>${gr('v',ab,[[0,'#6dffc6'],[.4,V],[1,'#0b8f7c']])}${gr('p',ab,[[0,'#58f7b8'],[.55,'#17b98a'],[1,'#0a6a66']])}${gr('q',ab,[[0,'#7fffd0'],[1,'#0a7a70']])}${gr('j',ab,[[0,'#0a5c60'],[.55,'#12a582'],[1,'#45f0ae']])}${gr('b',ab,[[0,'#05020c'],[.45,'#3a0733'],[1,'#8e0f5c']])}${gr('g',ab,[[0,'#a3145f'],[1,'#ff4f9f']])}${gr('l',ab,[[0,'#a81763'],[1,'#ff7ab8']])}${gr('o',ab,[[0,'#fff3a8'],[.5,'#ffc62e'],[1,'#ff7a1f']])}${gr('m',ab,[[0,'#12a582'],[.5,V],[1,'#8dffd4']])}</defs>
 <g class="golpe"><path d="M44 120C34 54 66 30 120 30S206 54 196 120z" fill="#0a5558"/>${puas(34,[[70,7],[95,13],[120,16],[145,13],[170,7]])}
 <path d="M14 98Q14 78 27 76H213Q226 78 226 98C228 178 190 226 120 226S12 178 14 98z" fill="${u('j')}"/><path d="M19 120C23 180 64 219 120 219S217 180 221 120" fill="none" stroke="#c9ffe9" stroke-width="1.800" stroke-linecap="round" opacity=".4"/>
 <path d="M24 102Q24 88 38 86H202Q216 88 216 102C214 166 182 212 120 212S26 166 24 102z" fill="#04302f"/><path d="M27 102Q27 91 39 89H201Q213 91 213 102C211 164 180 209 120 209S29 164 27 102z" fill="${u('g')}"/>
 <path d="M55 76C52 140 80 178 120 178S188 140 185 76z" fill="#5c0a45"/><path d="M57 76C54 138 82 175 120 175S186 138 183 76z" fill="${u('b')}"/>
 <path d="M84 124C84 108 100 104 120 110 140 104 156 108 156 124 156 152 142 168 120 168S84 152 84 124z" fill="${u('l')}"/><path d="M120 116V152" stroke="#8e0f5c" stroke-width="3" stroke-linecap="round" opacity=".7"/><path d="M93 124C94 117 101 115 108 116" fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round" opacity=".45"/>
 ${zonas}${SITIO.map((p,i)=>[p,i]).sort((a,b)=>a[0].y-b[0].y).map(([p,i])=>diente(p,i)).join('')}
 <g class="cab"><g class="morro"><path d="M23 56C14 92 62 114 120 114S226 92 217 56z" fill="#04302f"/><path d="M25 50C17 88 64 109 120 109S223 88 215 50C200 30 40 30 25 50z" fill="${u('m')}"/>
  <path d="M36 84C56 99 88 104 120 104S184 99 204 84" fill="none" stroke="#e6fff5" stroke-width="2" stroke-linecap="round" opacity=".55"/>
  ${[[97,-1],[143,1]].map(([x,l])=>`<ellipse cx="${x}" cy="88" rx="12" ry="6.500" fill="#0b8f7c"/><ellipse cx="${x+l}" cy="88.500" rx="7.500" ry="3.400" fill="#032426"/>`).join('')}
  ${[[62,80,5],[78,88,4],[178,80,5],[162,88,4],[50,70,4],[190,70,4],[120,76,5],[104,71,3.500],[136,71,3.500]].map(([x,y,r])=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.5}" fill="#0b8f7c" opacity=".6"/>`).join('')}</g>
  <path d="M28 60C38 38 70 30 120 30S202 38 212 60C190 74 160 62 120 66 80 62 50 74 28 60z" fill="${u('p')}"/>${puas(28,[[102,6],[120,10],[138,6]])}
  ${[[108,46],[132,46],[120,54]].map(([x,y])=>`<path d="M${x-7} ${y}l7-4 7 4-7 4z" fill="#0a6a66" opacity=".8"/>`).join('')}${ojo(72)}${ojo(168)}${parpado(72,1)}${parpado(168,-1)}</g></g>`};
const DD='M-8.700 0C-8.700-11-5.500-22.500 0-24.500 5.500-22.500 8.700-11 8.700 0 5 3.400-5 3.400-8.700 0z';
const pieza=(p,dentro,at='')=>`<g transform="translate(${p.x} ${p.y}) scale(${p.k})" ${at}><ellipse class="hueco" rx="10.600" ry="4.800" fill="#4a0838"/><g clip-path="url(#cocd)"><g class="dd" ${dentro?'style="transform:translateY(18px)"':''}><path d="${DD}" fill="url(#gH)" stroke="#5b3a78" stroke-width="1"/><path d="M-4.600-5C-4.400-12-2.600-18-.4-20.500" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g></g>`;
/* un recorte por cada sitio donde se dibuja: la encía tapa lo que se hunde */
const recorte=id=>`<clipPath id="${id}"><path d="M-14-40H14V0C9 6-9 6-14 0z"/></clipPath>`;
const abre=s=>{s.h=Array(ND).fill(0);s.mal=azar(ND);s.k++};
const sigue=(s,p)=>{do p=(p+1)%s.viv.length;while(!s.viv[p]);return p};
/* margen para el dedo alrededor de cada diente; va debajo de todos, así siempre manda el diente que se ve */
const ZONAS=SITIO.map((p,i)=>`<rect class="zo" data-i="${i}" x="-13" y="-27" width="26" height="34" fill="transparent" transform="translate(${p.x} ${p.y}) scale(${p.k})"/>`).join('');
let oido='';
JUEGOS.coco={nombre:'Cocodrilo',min:2,max:4,conNivel:()=>false,
  reglas:['El cocodrilo tiene 12 dientes y uno, elegido al azar, le hace cerrar la boca.','Por turnos, cada jugador pulsa un diente, que se queda hundido.','Quien pulsa el diente peligroso recibe el mordisco y queda eliminado.','Después la boca se abre con los 12 dientes y otro peligroso al azar.','Gana el último jugador que quede.'],
  crea(n,o,ini){const s={viv:Array(n).fill(1),t:ini%n,k:0};abre(s);return s},
  turnos:s=>s.auto||s.over?[]:[s.t],
  jugadas:s=>rango(ND).filter(i=>!s.h[i]),
  aplica(s,p,d){s.h[d]=1;s.k++;s.msg='';
    if(d!==s.mal){s.t=sigue(s,p);return}
    s.viv[p]=0;s.mord={p,d};s.msg=`¡Mordisco! {${p}} queda fuera`;s.auto=MORDISCO},
  tic(s){const p=s.mord.p;delete s.auto;delete s.mord;s.msg='';abre(s);
    if(suma(s.viv)===1)s.over={g:[s.viv.indexOf(1)]};else s.t=sigue(s,p)},
  vista(s){delete s.mal;return s},
  ia(s){return elige(this.jugadas(s))},
  info:(s,p)=>s.viv[p]?'En juego':'Eliminado',
  bajo:(s,p)=>s.viv[p]?'':'<u class="elim" hidden></u>',
  /* la mesa puede redibujarse sin que pase nada (alguien entra o sale): solo suena lo nuevo */
  son(s,toca){const k=M.num+'|'+s.k;if(k===oido)return [];oido=k;
    if(s.mord)return [[190,0,.05],[3200,.27,.07,900,'ruido',3],[700,.28,.22,90,'ruido',3],[150,.28,.3,42,'sine',5],[95,.3,.5,48,'sawtooth',.7]];
    const t=toca?[[520,.16,.08],[700,.25,.1]]:[];
    return s.h.some(Boolean)?[[260,0,.045,150,'square',.5],[1500,0,.03,600,'ruido',.9],[130,.05,.09,80],...t]:[[70,0,.5,170,'sawtooth',.35],[300,.05,.4,900,'ruido',.35],...t.map(([f,x,d])=>[f,x+.45,d])]},
  /* el dibujo se crea una vez y las animaciones salen de cambiar sus clases */
  pinta:()=>`<div class="fisica"><svg class="tab coco mord" viewBox="6 2 228 228" role="group" aria-label="Boca del cocodrilo">${recorte('cocd')}${dibujo('cm',(p,i)=>pieza(p,0,`class="dt" data-i="${i}" style="--i:${i}"`)+'</g>',ZONAS)}</svg></div>`,
  vivo(mesa,s,yo,u){const g=mesa.querySelector('.coco');g.getBoundingClientRect(); // al crearse, parte cerrado y se abre
    g.classList.toggle('mord',!!s.mord);
    g.querySelectorAll('.zo').forEach(e=>{const i=+e.dataset.i;if(u.puede&&!s.h[i])e.dataset.m=i;else delete e.dataset.m});
    g.querySelectorAll('.dt').forEach(e=>{const i=+e.dataset.i,ya=!!s.h[i],ok=u.puede&&!ya;
      e.classList.toggle('hund',ya);e.classList.toggle('malo',!!s.mord&&s.mord.d===i);e.classList.toggle('ok',ok);
      for(const [k,v] of [['data-m',ok&&i],['tabindex',ok&&0],['role',ok&&'button']])if(v===false)e.removeAttribute(k);else e.setAttribute(k,v);
      e.setAttribute('aria-label',`Diente ${i+1}${ya?', hundido':''}`)})},
  _:{ND,SITIO,arte:()=>recorte('coca').replace('coca','cocp')+dibujo('cp',(p,i)=>pieza(p,i===4||i===9).replace('#cocd','#cocp')+'</g>')}
};
}
