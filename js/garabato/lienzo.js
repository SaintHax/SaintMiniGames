/* ================= Garabato: lienzo =================
   Todos los dispositivos pintan sobre el mismo lienzo de 1200×900 y la pantalla solo lo escala: así el dibujo sale igual en todas partes. */
const GBCOL=[['Negro','#17171f'],['Blanco','#ffffff'],['Gris','#8e93a6'],['Marrón','#8a4b22'],['Rojo','#f0283c'],['Naranja','#ff8a1f'],['Amarillo','#ffd21f'],['Verde claro','#7ddb4a'],
  ['Verde oscuro','#128a45'],['Turquesa','#12c9c0'],['Azul claro','#4bb4ff'],['Azul oscuro','#1f46d8'],['Morado','#8a3fe0'],['Rosa','#ff6fc1'],['Beige','#f4d3ac'],['Granate','#8c1233']];
const GBI=(()=>{const s=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;return {
  l:s('<path d="M4 20l1-5L16 4l4 4L9 19zM13.500 6.500l4 4"/>'),g:s('<path d="M8.500 19l-5-5L13 4.500l7 7L12.500 19zM8 9.500l7 7M8.500 19H20"/>'),f:s('<path d="M4 12l8-8 7.500 7.500-7 7a2 2 0 0 1-3 0L4 13zM4.500 12h14M9 7L6.500 3.500"/><path d="M20.500 15.500c1 1.500 1.500 2.300 1.500 3a1.500 1.500 0 0 1-3 0c0-.7.500-1.500 1.500-3z" fill="currentColor"/>'),
  de:s('<path d="M9 6L4 11l5 5M4.500 11H15a5 5 0 0 1 0 10h-3"/>'),re:s('<path d="M15 6l5 5-5 5M19.500 11H9a5 5 0 0 0 0 10h3"/>'),li:s('<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13M10.500 11v5M13.500 11v5"/>'),
  baja:s('<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>'),ant:s('<path d="M18 5l-9 7 9 7zM6 5v14"/>'),sig:s('<path d="M6 5l9 7-9 7zM18 5v14"/>'),pau:s('<path d="M8 5v14M16 5v14"/>'),pla:s('<path d="M7 4l12 8-12 8z"/>'),sal:s('<path d="M4 5l7 7-7 7zM12 5l7 7-7 7z"/>'),gen:s('<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20q0-6.500 6.500-6.500t6.500 6.500M16 5a3.500 3.500 0 0 1 0 6.500M18 14q3.500 1.200 3.500 6"/>'),
  ok:s('<path d="M5 12.500l4.500 4.500L19 7.500"/>'),man:s('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  adivina:s('<path d="M4 20l1-4 9-9 3 3-9 9zM12 9l3 3"/><path d="M18 3.500a2 2 0 1 1 1.500 3.300q-1 .4-1 1.400M18.500 11v.1"/>'),cadena:s('<rect x="2.500" y="4" width="8" height="6" rx="2"/><rect x="13.500" y="14" width="8" height="6" rx="2"/><path d="M10.500 7H15q2.500 0 2.500 2.500V14M13.500 17H9q-2.500 0-2.500-2.500V10"/>'),
  duelo:s('<rect x="2.500" y="6" width="8" height="12" rx="2"/><rect x="13.500" y="6" width="8" height="12" rx="2"/><path d="M5 14l1.500-4L8 14M16 10l3 4M19 10l-3 4"/>'),relampago:s('<path d="M13 2.500L5 13.500h6L10 21.500l8.500-11.500h-6z"/>'),
  memoria:s('<path d="M2.500 12q9.500-13 19 0-9.500 13-19 0z"/><circle cx="12" cy="12" r="3"/>'),medias:s('<circle cx="12" cy="12" r="9"/><path d="M12 3v18"/><path d="M15 8.500h3.500M15 12h5M15 15.500h3.500"/>'),
  caos:s('<rect x="3.500" y="3.500" width="17" height="17" rx="4"/><path d="M8.500 8.500v.1M15.500 8.500v.1M12 12v.1M8.500 15.500v.1M15.500 15.500v.1" stroke-width="3"/>'),todos:s('<path d="M4 20q4-9 8-4t8-6"/><path d="M4 9l3-5 2 2-4 4zM20 15l-3 5-2-2 4-4z"/>')}})();
const GBL=(()=>{
  const W=GBW,H=GBH,nuevo=(w=W,h=H)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
  const limpia=g=>{g.setTransform(1,0,0,1,0,0);g.fillStyle='#fff';g.fillRect(0,0,W,H)};
  /* Trazo suavizado por tramos; se pinta igual de una vez que a trozos. de/a: puntos ya pintados y hasta cuál */
  function tramo(g,o,de,a,fin){
    const p=o.p,n=a;g.strokeStyle=g.fillStyle=GBCOL[o.c][1];g.lineWidth=GBG[o.g];g.lineCap=g.lineJoin='round';
    if(de===0&&n>0){g.beginPath();g.arc(p[0],p[1],GBG[o.g]/2,0,7);g.fill()}
    const m=i=>i<=0?[p[0],p[1]]:[(p[2*i-2]+p[2*i])/2,(p[2*i-1]+p[2*i+1])/2];
    for(let i=Math.max(1,de);i<n;i++){const a=m(i-1),b=m(i);g.beginPath();g.moveTo(a[0],a[1]);g.quadraticCurveTo(p[2*i-2],p[2*i-1],b[0],b[1]);g.stroke()}
    if(fin&&n>1){const a=m(n-1);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(p[2*n-2],p[2*n-1]);g.stroke()}}
  /* Relleno: se calcula una vez y se guarda en tramos horizontales */
  function mancha(g,o){
    if(!o.t){const d=g.getImageData(0,0,W,H).data,x0=Math.min(W-1,o.r[0]),y0=Math.min(H-1,o.r[1]),k=(y0*W+x0)*4,R=d[k],G=d[k+1],B=d[k+2],v=new Uint8Array(W*H),t=[],pila=[x0,y0];
      const es=i=>!v[i]&&Math.abs(d[i*4]-R)+Math.abs(d[i*4+1]-G)+Math.abs(d[i*4+2]-B)<96;
      while(pila.length){const y=pila.pop();let x=pila.pop();const f=y*W;if(!es(f+x))continue;let a=x,b=x;while(a>0&&es(f+a-1))a--;while(b<W-1&&es(f+b+1))b++;for(let i=a;i<=b;i++)v[f+i]=1;t.push(y,a,b);
        for(const q of [y-1,y+1])if(q>=0&&q<H){const h=q*W;let den=false;for(let i=a;i<=b;i++){const e=es(h+i);if(e&&!den)pila.push(i,q);den=e}}}
      Object.defineProperty(o,'t',{value:t,configurable:true})} // no viaja por la red
    g.fillStyle=GBCOL[o.c][1];const t=o.t;for(let i=0;i<t.length;i+=3)g.fillRect(t[i+1]-1,t[i]-1,t[i+2]-t[i+1]+3,3)}
  const op=(g,o)=>{if(o.x)return;if(o.r)mancha(g,o);else tramo(g,o,0,o.p.length/2,true)};
  const todo=(g,d,f)=>{limpia(g);for(const o of d.o)if(!f||f(o))op(g,o)};
  /* Miniatura guardada de un dibujo terminado */
  let taller=null;
  function imagen(d,s){const k=s===undefined?'_i':'_i'+s;if(d[k]&&d[k].v===d.o.length)return d[k];const t=taller=taller||nuevo();todo(t.getContext('2d',{willReadFrequently:true}),d,s===undefined?null:o=>o.s<=s);const c=nuevo(800,600),g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(t,0,0,800,600);c.v=d.o.length;Object.defineProperty(d,k,{value:c,configurable:true,writable:true});return c}
  const enCanvas=(cv,d,s)=>{cv.width=800;cv.height=600;cv.getContext('2d').drawImage(imagen(d,s),0,0)};
  /* Repite el dibujo trazo a trazo. avance(): de 0 a 1; s: solo ese paso, con lo anterior ya puesto */
  function repite(cv,d,avance,s){
    cv.width=W;cv.height=H;const g=cv.getContext('2d',{willReadFrequently:true}),l=d.o.filter(o=>!o.x&&(s===undefined||o.s===s));limpia(g);if(s!==undefined)for(const o of d.o)if(o.s<s)op(g,o);
    const peso=o=>o.r?30:o.p.length/2,tot=suma(l.map(peso))||1;let i=0,n=0,hecho=0,vivo=true;
    const paso=()=>{if(!vivo||!cv.isConnected)return;const q=Math.min(1,avance()),meta=q*tot;
      while(i<l.length){const o=l[i],p=peso(o);if(o.r){if(hecho+p>meta&&q<1)break;op(g,o)}else{const a=Math.min(p,Math.ceil(meta-hecho)),fin=a>=p||q>=1,h=fin?p:a;if(h>n){tramo(g,o,n,h,fin);n=h}if(!fin)break}hecho+=p;i++;n=0}
      if(i<l.length)requestAnimationFrame(paso)};
    paso();return ()=>vivo=false}

  /* ---------- Lienzo vivo: recibe trazos y, si toca, deja dibujar ----------
     cfg: {yo, dib, envia, toca, obj (la goma quita trazos propios enteros), mod, col, media (marco), alCambiar} */
  const T={h:'l',c:0,g:2}; // la herramienta se conserva entre turnos
  function vivo(marco,cfg){
    const d=cfg.dib,mo=cfg.mod===undefined?'':GBMOD[cfg.mod].k,cv=nuevo(),g=cv.getContext('2d',{willReadFrequently:true}),giro=document.createElement('div'),cur=document.createElement('i');giro.className='gb-g';cur.className='gb-cur';giro.append(cv);marco.replaceChildren(giro,cur);
    const L={cv,cfg,fin:false};let raf=0,sucio=true,des=[],reh=[],act=null,cola=[],env=0,cuenta=0,tEnv=0,nac={},gr=0,t0=performance.now();
    for(const o of d.o)if(o.a===cfg.yo)cuenta=Math.max(cuenta,o.i%GBN);
    const propios=()=>d.o.filter(o=>!o.x&&o.a===cfg.yo&&o.s===d.s),pide=()=>{if(!raf&&!L.fin)raf=requestAnimationFrame(cuadro)},inv=mo==='inv'&&cfg.toca;
    function cuadro(){raf=0;if(L.fin)return;if(!cv.isConnected){L.cierra();return}
      if(inv){const t=performance.now();limpia(g);let q=false;for(const o of d.o){const e=t-(nac[o.i]||0);if(!o.x&&(o===act||e<2000)){g.globalAlpha=o===act?1:Math.min(1,(2000-e)/500);op(g,o);q=true}}g.globalAlpha=1;if(q)pide();return}
      if(sucio){sucio=false;todo(g,d);for(const o of d.o)o._n=o.p?o.p.length/2:1;return}
      let q=false;for(const o of d.o){if(o.r){if(!o._n){o._n=1;op(g,o)}continue}const n=o.p.length/2,h=o._n||0;if(h>=n)continue;
        const a=o.a===cfg.yo||n-h>60?n:Math.min(n,h+Math.max(1,Math.ceil((n-h)/3)));if(!o.x)tramo(g,o,h,a,o!==act&&a===n&&!o.viva);o._n=a;if(a<n)q=true}
      if(q)pide()}
    const vuelve=()=>{sucio=true;pide()};
    /* de la red */
    L.llega=()=>pide();L.rehaz=vuelve;
    const cambia=()=>cfg.alCambiar&&cfg.alCambiar();
    L.estado=()=>({de:des.length>0,re:reh.length>0,tinta:mo==='tin'?Math.max(0,1-suma(d.o.filter(o=>!o.x&&!o.e&&o.p).map(gbLargo))/GBTINTA):null,quedan:mo==='t5'?5-propios().length:mo==='t1'?1-propios().length:null});
    if(cfg.toca){
      const pos=e=>{const r=marco.getBoundingClientRect();let x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
        if(mo==='gir'){const a=-gr,k=esc2(gr),cx=(x-.5)*W/k,cy=(y-.5)*H/k;x=(cx*Math.cos(a)-cy*Math.sin(a))/W+.5;y=(cx*Math.sin(a)+cy*Math.cos(a))/H+.5}
        x*=W;y*=H;if(mo==='esp')x=W-x;if(mo==='tem'){const t=performance.now()/1000;x+=Math.sin(t*31)*7+Math.sin(t*53+1)*5;y+=Math.cos(t*37)*7+Math.sin(t*47+2)*5}
        return [Math.max(0,Math.min(W,Math.round(x))),Math.max(0,Math.min(H,Math.round(y)))]};
      const grosor=()=>mo==='gig'?4:mo==='min'?0:T.g,color=()=>mo==='uno'?cfg.col:mo==='sor'?elige([0,3,4,5,6,8,9,10,11,12,13,15].filter(c=>c!==T.ult)):T.c;
      const vacia=()=>{tEnv=0;if(!act||env>=act.p.length)return;cfg.envia({k:'m',d:d.i,i:act.i,c:act.c,g:act.g,e:act.e,o:env,p:GBC.pon(act.p,env)});env=act.p.length};
      const hecho=a=>{des.push(a);if(des.length>200)des.shift();reh=[];cambia()};
      const ve=(l,x)=>{for(const i of l){const o=d.o.find(o=>o.i===i);if(o)o.x=x}cfg.envia({k:'x',d:d.i,l,x});vuelve();cambia()};
      const borra=q=>{const l=propios().filter(o=>o.p&&!act.l.includes(o.i)&&cerca(o,q,24+GBG[o.g]/2));const r=l.map(o=>o.i);if(r.length){act.l.push(...r);ve(r,1)}};
      const cerca=(o,q,m)=>{const p=o.p;for(let i=0;i<p.length;i+=2){const j=Math.max(0,i-2),dx=p[i]-p[j],dy=p[i+1]-p[j+1],l=dx*dx+dy*dy,t=l?Math.max(0,Math.min(1,((q[0]-p[j])*dx+(q[1]-p[j+1])*dy)/l)):0;if(Math.hypot(q[0]-p[j]-t*dx,q[1]-p[j+1]-t*dy)<m)return true}return false};
      let dedo=null;
      const baja=e=>{if(dedo!==null||e.button>0||L.fin||cfg.dib!==d)return;e.preventDefault();if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();const q=pos(e),h=mo==='sin'&&T.h==='g'?'l':T.h;
        const n=L.estado().quedan;if(n!==null&&n<=0)return cfg.aviso&&cfg.aviso(mo==='t1'?'Solo un trazo: borra para empezar de nuevo':'No quedan trazos');if(mo==='tin'&&L.estado().tinta<=0&&h!=='g')return cfg.aviso&&cfg.aviso('Se ha acabado la tinta');
        const i=cfg.yo*GBN+ ++cuenta,s=d.s===undefined?{}:{s:d.s};
        if(h==='f'){if(mo==='t1'){return}const o={i,a:cfg.yo,c:color(),r:q,...s};T.ult=o.c;d.o.push(o);nac[i]=performance.now();cfg.envia({k:'f',d:d.i,i,c:o.c,r:GBC.pon(q)});hecho({l:[i],x:0});pide();return}
        dedo=e.pointerId;try{marco.setPointerCapture(dedo)}catch(e){}
        if(h==='g'&&cfg.obj){act={l:[]};borra(q);return}
        act={i,a:cfg.yo,c:h==='g'?1:color(),g:h==='g'?Math.max(1,grosor()):grosor(),p:q.slice(),...s};if(h==='g')act.e=1;else T.ult=act.c;env=0;d.o.push(act);pide();tEnv=setTimeout(vacia,30)};
      const mueve=e=>{raton(e);if(e.pointerId!==dedo||!act)return;const l=e.getCoalescedEvents?e.getCoalescedEvents():[];for(const v of l.length?l:[e]){const q=pos(v);if(act.l){borra(q);continue}
          const p=act.p,n=p.length;if(Math.hypot(q[0]-p[n-2],q[1]-p[n-1])<4)continue;if(n>=11998||mo==='tin'&&!act.e&&L.estado().tinta<=0){sube(e);return}p.push(q[0],q[1])}
        if(act&&act.p){pide();if(!tEnv)tEnv=setTimeout(vacia,50)}if(mo==='tin')cambia()};
      const sube=e=>{if(e.pointerId!==dedo)return;dedo=null;const a=act;if(!a)return;if(a.l){act=null;if(a.l.length)hecho({l:a.l,x:1});return}clearTimeout(tEnv);vacia();act=null;nac[a.i]=performance.now();if(!inv)tramo(g,a,a._n||0,a.p.length/2,true);a._n=a.p.length/2;pide();hecho({l:[a.i],x:0})};
      const raton=e=>{if(e.pointerType!=='mouse'){cur.style.opacity=0;return}const r=marco.getBoundingClientRect(),z=(T.h==='f'?10:T.h==='g'&&cfg.obj?48:GBG[T.h==='g'?Math.max(1,grosor()):grosor()])*r.width/W*(mo==='gir'?esc2(gr):1);cur.style.cssText=`opacity:1;width:${z}px;height:${z}px;left:${e.clientX-r.left}px;top:${e.clientY-r.top}px;background:${T.h==='l'&&mo!=='sor'?GBCOL[mo==='uno'?cfg.col:T.c][1]+'66':'transparent'}`};
      const nada=e=>e.preventDefault();
      marco.onpointerdown=baja;marco.onpointermove=mueve;marco.onpointerup=marco.onpointercancel=sube;marco.onpointerleave=()=>cur.style.opacity=0;marco.addEventListener('touchstart',nada,{passive:false});marco.addEventListener('touchmove',nada,{passive:false});marco.classList.add('toca');
      L.cierraToque=()=>{if(act&&dedo!==null)sube({pointerId:dedo});marco.onpointerdown=marco.onpointermove=marco.onpointerup=marco.onpointercancel=marco.onpointerleave=null;marco.removeEventListener('touchstart',nada);marco.removeEventListener('touchmove',nada);marco.classList.remove('toca');cur.style.opacity=0};
      L.deshaz=()=>{if(mo==='sin'||act)return;const a=des.pop();if(!a)return;reh.push(a);ve(a.l,a.x?0:1)};
      L.rehace=()=>{if(mo==='sin'||act)return;const a=reh.pop();if(!a)return;des.push(a);ve(a.l,a.x)};
      L.limpia=()=>{if(mo==='sin'||act)return;const l=propios().map(o=>o.i);if(l.length){ve(l,1);hecho({l,x:1})}};
      L.repite=i=>{const o=d.o.find(o=>o.i===i);if(o&&o.p)cfg.envia({k:'m',d:d.i,i,c:o.c,g:o.g,e:o.e,o:0,p:GBC.pon(o.p)})};
      if(mo==='gir'){const v=()=>{if(L.fin||!cv.isConnected)return;gr=(performance.now()-t0)/1000*.16;giro.style.transform=`scale(${esc2(gr)}) rotate(${gr}rad)`;requestAnimationFrame(v)};v()}
      if(mo==='esp')giro.style.transform='';
    }
    L.cierra=()=>{if(L.fin)return;if(L.cierraToque)L.cierraToque();L.fin=true;cancelAnimationFrame(raf);clearTimeout(tEnv)};
    limpia(g);cuadro();return L}
  /* escala para que el lienzo girado quepa en su marco */
  const esc2=a=>{const c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a));return Math.min(W/(W*c+H*s),H/(W*s+H*c))};
  return {vivo,imagen,enCanvas,repite,T,todo,nuevo}
})();
