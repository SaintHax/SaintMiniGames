/* ================= Utilidades compartidas =================
   Cada juego se registra en JUEGOS con esta forma:
     crea(n, ops, ini)  estado inicial (JSON puro)
     turnos(s)          asientos que pueden actuar ahora
     jugadas(s, p)      jugadas legales de p
     vale(s, p, m)      (opcional) validación propia si la lista no basta
     aplica(s, p, m)    ejecuta la jugada
     tic(s)             (opcional) avanza solo cuando hay s.auto (ms)
     vista(s, p, ia)    (opcional) quita lo que p no debe ver
     ia(s, p, nivel)    jugada de la CPU; recibe SU vista, así que no hace trampas
     pinta(s, yo, u)    devuelve el HTML del tablero
     siempre            (opcional) el tiempo corre con s.auto y aun así se puede jugar; las jugadas llevan p y s.k cambia en cada paso
     directo, rt(p, d)  (opcional) juego en tiempo real y mensajes que se mandan en directo
     ui(u, v, s, yo)    (opcional) clic de interfaz; devuelve una jugada o nada
   El final se marca con s.over = {g:[ganadores]} (vacío = empate).
   En s.msg, {0} es el nombre del jugador 0. */
const JUEGOS={};
const azar=n=>Math.floor(Math.random()*n);
const elige=a=>a[azar(a.length)];
const baraja=a=>{for(let i=a.length-1;i>0;i--){const j=azar(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const copia=o=>JSON.parse(JSON.stringify(o));
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const suma=a=>a.reduce((x,y)=>x+y,0);
const rango=n=>Array.from({length:n},(_,i)=>i);
const COLORES=['#00e5ff','#ff2bd6','#ffb61f','#2ee89a','#9d6bff','#ff6a3d'];
const CORONA='<path d="M-17-7l8 6L0-15 9-1l8-6-4 19h-26z"/><circle cx="-17" cy="-9" r="2.6"/><circle cx="17" cy="-9" r="2.6"/><circle cy="-17" r="2.8"/>';
/* Atributos para jugar (dm) o para clics de interfaz (du) */
const dm=m=>`data-m="${esc(JSON.stringify(m))}"`;
const du=v=>`data-u="${esc(JSON.stringify(v))}"`;
const mejores=(a,f)=>{let b=-Infinity,r=[];for(const x of a){const v=f(x);if(v>b){b=v;r=[x]}else if(v===b)r.push(x)}return r};
const maximos=p=>{const m=Math.max(...p);return rango(p.length).filter(i=>p[i]===m)};
/* Movimiento animado de una ficha: k = clave, p = puntos por los que pasa */
const mueveFx=(s,k,p)=>{s.fx={n:((s.fx&&s.fx.n)||0)+1,k,p}};
const PUNTOS={0:[],1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]};
const dado=(v,color='#9d6bff')=>{const id=tinte(color);return `<svg class="dado" viewBox="0 0 60 62" role="img" aria-label="${v?'Dado: '+v:'Dado'}"><rect x="3" y="8" width="54" height="52" rx="15" fill="url(#${id}l)"/><rect x="3" y="2" width="54" height="52" rx="15" fill="url(#${id})"/><rect x="4" y="3" width="52" height="50" rx="14" fill="none" stroke="#fff" stroke-width="1.500" opacity=".4"/><circle cx="30" cy="28" r="22.500" fill="#fff" opacity=".1"/>${v?PUNTOS[v].map(([x,y])=>`<circle cx="${30+x*13.500}" cy="${29+y*13.500}" r="5.600" fill="#0b0a12" opacity=".35"/><circle cx="${30+x*13.500}" cy="${28+y*13.500}" r="5.200" fill="#fff"/>`).join(''):`<g transform="translate(30 31) scale(.9)" fill="#fff">${CORONA}</g>`}</svg>`};
const GANSO='<path d="M27 24C24 12 40 7 45 17 50 28 38 37 41 49 50 46 62 44 70 47 79 50 86 46 93 36 97 56 88 76 64 79 44 81 27 76 26 59 25 45 35 38 35 28 33 27 29 27 27 24z" fill="url(#gH)" stroke="url(#gT)" stroke-width="3" stroke-linejoin="round"/><path d="M50 57C60 50 74 53 85 47 83 62 71 71 57 67 50 65 48 61 50 57z" fill="#b3b1e6" stroke="#6f6bb5" stroke-width="1.800"/><path d="M58 63C66 64 74 60 78 55M60 58C66 59 71 57 75 54" fill="none" stroke="#6f6bb5" stroke-width="1.600" stroke-linecap="round"/><path d="M28 15.500L11 22 28 26.500C31 23 31 18 28 15.500z" fill="#ffb61f" stroke="#8a4b00" stroke-width="1.600" stroke-linejoin="round"/><circle cx="35.500" cy="17.500" r="2.500" fill="#14131f"/><circle cx="34.800" cy="16.800" r=".8" fill="#fff"/>';
/* ---------- Material de las fichas ---------- */
const hex6=c=>c.length===4?'#'+[1,2,3].map(i=>c[i]+c[i]).join(''):c;
const mezcla=(a,b,k)=>{a=hex6(a);b=hex6(b);return '#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-k)+parseInt(b.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('')};
/* Cada color va del suyo a un vecino más profundo, como el degradado de la marca */
const VECINO={'#00e5ff':'#2456ff','#ff2bd6':'#7b1fff','#ffb61f':'#ff5a1f','#2ee89a':'#0a8fa8','#9d6bff':'#4a2be0','#ff6a3d':'#d01858','#2f8bff':'#3a2be0','#ff3b5c':'#b0127a','#1fd18a':'#067a8c'};
const hondo=c=>VECINO[c]||mezcla(c,'#14102e',.5);
const TINTES={};
/* t…: degradado de la cara; t…h: hueco; t…l: canto */
const tinte=c=>{const id='t'+c.slice(1);if(!TINTES[id]&&typeof document!=='undefined'){TINTES[id]=1;const v=hondo(c),L=(s,x,a)=>`<linearGradient id="${id}${s}" ${x}>${a.map(([o,q])=>`<stop offset="${o}" stop-color="${q}"/>`).join('')}</linearGradient>`;
  document.querySelector('defs').insertAdjacentHTML('beforeend',L('','x1=".15" y1="0" x2=".85" y2="1"',[[0,mezcla(c,'#ffffff',.32)],[.45,c],[1,v]])+L('h','x1=".2" y1="0" x2=".8" y2="1"',[[0,mezcla(v,'#0b0a12',.3)],[1,mezcla(c,v,.35)]])+L('l','x1="0" y1="0" x2="1" y2="0"',[[0,mezcla(v,'#0b0a12',.2)],[.3,mezcla(c,v,.4)],[1,mezcla(v,'#0b0a12',.5)]]))}return id};
/* Ficha lisa de radio 44 centrada en 0,0: canto, cara en degradado, hueco pulido y reflejo. La dama son dos fichas con aro y corona de oro. */
const disco=(c,{canto=8,dama=false,corona=dama}={})=>{const id=tinte(c),h=dama?Math.max(17,canto):canto,y=-h/2,os=mezcla(hondo(c),'#0b0a12',.55);
  return `${h?`<ellipse cy="${-y+3}" rx="46" ry="45" fill="#000" opacity=".4"/><path d="M-44 ${y}V${-y}A44 44 0 0 0 44 ${-y}V${y}z" fill="url(#${id}l)"/>${dama?`<path d="M-44 0A44 44 0 0 0 44 0" fill="none" stroke="#0b0a12" stroke-width="3.500"/>`:''}`:''}<g transform="translate(0 ${y})"><circle r="44" fill="url(#${id})"/><circle r="43" fill="none" stroke="#fff" stroke-width="1.600" opacity=".4"/><circle r="31" fill="url(#${id}h)"/><path d="M-29.500 -4A30 30 0 0 1 29.500 -4A34 34 0 0 0 -29.500 -4z" fill="${os}" opacity=".45"/><circle r="31" fill="none" stroke="#fff" stroke-width="1.600" opacity=".45"/>${dama?`<circle r="37.500" fill="none" stroke="url(#gO)" stroke-width="3.400"/>`:''}${corona?`<g transform="translate(0 5) scale(1.200)"><g fill="#0b0a12" opacity=".55" transform="translate(0 2)">${CORONA}</g><g fill="url(#gO)">${CORONA}</g></g>`:''}<path d="M-40 -10A41.500 41.500 0 0 1 12 -39.500C-6 -37 -30 -28 -40 -10z" fill="#fff" opacity=".6"/></g>`};
/* Peón visto de frente, con la base en 0,0; radio 1 = medio ancho de la base */
const peon=c=>{const id=tinte(c),b=mezcla(hondo(c),'#0b0a12',.6);return `<ellipse cx=".1" cy=".12" rx="1.080" ry=".52" fill="#000" opacity=".45"/><path d="M-.95-.12C-.95.4.95.4.95-.12V-.36H-.95z" fill="url(#${id}l)"/><ellipse cy="-.36" rx=".95" ry=".4" fill="url(#${id})"/><path d="M-.62-.4C-.5-1-.34-1.250-.3-1.720H.3C.34-1.250.5-1 .62-.4.4-.18-.4-.18-.62-.4z" fill="url(#${id}l)"/><path d="M-.36-.55C-.28-1.050-.16-1.300-.13-1.700" fill="none" stroke="#fff" stroke-width=".09" opacity=".55" stroke-linecap="round"/><ellipse cy="-1.640" rx=".46" ry=".17" fill="url(#${id})" stroke="${b}" stroke-width=".04"/><circle cy="-2.120" r=".6" fill="url(#${id})" stroke="${b}" stroke-width=".04"/><ellipse cx="-.2" cy="-2.360" rx=".2" ry=".12" fill="#fff" opacity=".85" transform="rotate(-28 -.2 -2.360)"/>`};
const ficha=(k,x,y,color,r,cls='',attr='')=>`<g class="tk ${cls}" data-k="${k}" data-x="${x}" data-y="${y}" style="transform:translate(${x}px,${y}px)" ${attr}><circle class="halo" cy="${r*.35}" r="${r*1.25}" fill="${color}" opacity="0"/><ellipse class="aro" cy="${r*.62}" rx="${r*1.12}" ry="${r*.6}" fill="none" stroke="none" stroke-width="${r*.16}"/><g transform="translate(0 ${r*.78}) scale(${r*.84})">${peon(color)}</g><rect x="${-r}" y="${-r*1.5}" width="${2*r}" height="${r*2.6}" fill="transparent"/></g>`;
/* Lienzos que ocupan justo el alto disponible */
const altoLibre=(cv,abajo)=>innerHeight-(cv.closest('#mesa').getBoundingClientRect().top+scrollY)-(abajo?abajo.offsetHeight+14:0)-24;
const alMedir=(cv,f)=>{const ro=new ResizeObserver(()=>{if(!cv.isConnected){ro.disconnect();removeEventListener("resize",f);return}requestAnimationFrame(f)});ro.observe(cv.parentNode.parentNode);addEventListener('resize',f);f()};
/* Campo en lienzo que elige tumbado o de pie según lo que más llene. De pie, x=0 queda abajo; con giro() se ve desde el otro lado.
   Devuelve aMesa (pantalla a campo), prepara (contexto en unidades del campo), k (píxeles por unidad) y ang (para textos derechos). */
function campo(cv,W,H,M,giro,dib,siempreVert){
  const c={k:1,vert:false,dpr:1};
  c.mide=()=>{if(!cv.parentNode||!cv.parentNode.clientWidth)return;const w=cv.parentNode.clientWidth,h=Math.max(200,altoLibre(cv)),a=Math.min(w/(W+2*M),h/(H+2*M)),b=Math.min(w/(H+2*M),h/(W+2*M));c.dpr=Math.min(2,devicePixelRatio||1);c.vert=siempreVert||b>a*1.05;c.k=c.vert?b:a;
    const cw=Math.floor((c.vert?H+2*M:W+2*M)*c.k),ch=Math.floor((c.vert?W+2*M:H+2*M)*c.k);cv.style.width=cw+'px';cv.style.height=ch+'px';cv.width=cw*c.dpr;cv.height=ch*c.dpr;dib(performance.now())};
  c.prepara=g=>{const s=c.k*c.dpr;g.setTransform(s,0,0,s,0,0);g.clearRect(0,0,W+H+4*M,W+H+4*M);if(c.vert){g.translate(0,W+2*M);g.rotate(-Math.PI/2)}if(giro()){g.translate(W+2*M,H+2*M);g.rotate(Math.PI)}g.translate(M,M)};
  c.ang=()=>(c.vert?Math.PI/2:0)+(giro()?Math.PI:0);
  c.aMesa=e=>{const r=cv.getBoundingClientRect(),a=(e.clientX-r.left)/c.k,b=(e.clientY-r.top)/c.k;let x=c.vert?W+2*M-b:a,y=c.vert?a:b;if(giro()){x=W+2*M-x;y=H+2*M-y}return [x-M,y-M]};
  alMedir(cv,c.mide);return c}
