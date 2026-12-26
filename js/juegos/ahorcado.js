{
const limpia=w=>String(w||'').toUpperCase().replace(/Ñ/g,'\u0001').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\u0001/g,'Ñ').replace(/[^A-ZÑ ]/g,' ').replace(/ +/g,' ').trim();
const DIC=(()=>{const v=new Set(),r=[];for(const [p,l] of Object.entries(PALABRAS))for(const x of l.split(' ')){const w=limpia(x);if(!v.has(w)){v.add(w);r.push({w,p})}}return r})();
/* Palabra al azar sin repetir: recuerda las que ya han salido en este dispositivo hasta gastarlas todas */
let usadas=null;
function alAzar(){const mem=typeof lee==='function';if(!usadas)usadas=new Set(mem?lee('palabras',[]):[]);
  let l=DIC.filter(d=>!usadas.has(d.w));if(!l.length){usadas.clear();l=DIC}
  const cat=elige([...new Set(l.map(d=>d.p))]),d=azar(3)?elige(l):elige(l.filter(x=>x.p===cat));usadas.add(d.w);if(mem)guarda('palabras',[...usadas]);return d}
const ABC='ABCDEFGHIJKLMNÑOPQRSTUVWXYZ',FREC='EAOSRNIDLCTUMPBGVYQHFZJÑXKW',MAX=6;
const patron=s=>s.pat;
const pat=s=>s.pal.split('').map(c=>c===' '||s.let.includes(c)?c:'_').join('');
const sigue=(s,p)=>{do p=(p+1)%s.pts.length;while(p===s.pone);return p};
function fin(s,bien,p){s.fase='fin';s.pat=s.pal;s.bien=bien;
  if(bien){s.pts[p]++;s.msg=`{${p}} completa la palabra: ${s.pal}`}else{s.pts[s.pone]++;s.msg=`¡Ahorcado! Era ${s.pal}. Punto para {${s.pone}}`}
  if(++s.ronda>=s.tot){const g=maximos(s.pts);s.over={g:g.length===s.pts.length?[]:g}}else s.auto=5000}
const palOk=w=>w.length>=3&&w.length<=20&&!w.includes(' ');
JUEGOS.ahorcado={nombre:'Ahorcado',min:2,max:6,
  ops:[{k:'vu',t:'Duración',v:[[1,'1 palabra por jugador'],[2,'2 palabras por jugador'],[3,'3 palabras por jugador']],d:2}],
  reglas:['En cada ronda, un jugador escribe la palabra secreta y los demás la adivinan. Después cambia el turno de escribir.','Di una letra. Si está en la palabra, se escribe en todos sus huecos y sigues jugando. Si no, se dibuja una parte del ahorcado y pasa el turno.','También puedes decir la palabra entera. Si no es, cuenta como un fallo.','Quien completa la palabra gana la ronda. Con 6 fallos, la gana quien la puso. Cada ronda vale <b>1 punto</b>.','Las tildes no cuentan. La Ñ sí.'],
  oculto:s=>s.fase==='pon',
  crea:(n,o,ini)=>({pts:Array(n).fill(0),pone:(ini+1)%n,ronda:0,tot:n*o.vu,fase:'pon',let:[],fal:0,pat:''}),
  turnos:s=>s.fase==='pon'?[s.pone]:s.fase==='adv'?[s.t]:[],
  jugadas:s=>s.fase==='adv'?ABC.split('').filter(l=>!s.let.includes(l)):[],
  vale(s,p,m){if(s.fase==='pon')return !!m&&typeof m.pon==='string'&&palOk(limpia(m.pon));
    return typeof m==='string'?m.length===1&&ABC.includes(m)&&!s.let.includes(m):!!m&&typeof m.di==='string'&&limpia(m.di).length>0},
  aplica(s,p,m){
    if(s.fase==='pon'){s.pal=limpia(m.pon);s.pista=String(m.pista||'').slice(0,30);s.let=[];s.fal=0;s.mal=[];s.fase='adv';s.t=sigue(s,s.pone);s.pat=pat(s);s.msg=`{${p}} ya ha puesto la palabra`;return}
    const falla=t=>{s.fal++;s.msg=t;if(s.fal>=MAX)fin(s,false);else s.t=sigue(s,p)};
    if(typeof m==='string'){s.let.push(m);const k=s.pal.split(m).length-1;
      if(!k){s.mal.push(m);return falla(`{${p}} dice la ${m}, y no está`)}
      s.pat=pat(s);s.msg=`{${p}} acierta la ${m}`;if(!s.pat.includes('_'))fin(s,true,p);return}
    const w=limpia(m.di);if(w===s.pal)return fin(s,true,p);
    falla(`{${p}} dice ${w.slice(0,36)}, y no es`)},
  tic(s){delete s.auto;s.pone=(s.pone+1)%s.pts.length;s.fase='pon';s.pal='';s.pat='';s.pista='';s.let=[];s.mal=[];s.fal=0;s.msg=''},
  vista(s,p){if(s.fase==='adv'&&p!==s.pone)delete s.pal;return s},
  ia(s,p,nv){
    if(s.fase==='pon'){const d=alAzar();return {pon:d.w,pista:d.p}}
    const l=this.jugadas(s),q=s.pat,re=new RegExp('^'+q.replace(/_/g,`[^${s.let.join('')||' '} ]`)+'$');
    if(nv===2||(nv===1&&azar(3))){let c=DIC.filter(d=>re.test(d.w));const m=c.filter(d=>d.p===s.pista);if(m.length)c=m;
      if(c.length)return elige(mejores(l,x=>c.filter(d=>d.w.includes(x)).length))}
    const f=l.slice().sort((a,b)=>FREC.indexOf(a)-FREC.indexOf(b));return nv?f[0]:f[azar(Math.min(7,f.length))]},
  ui(u,v,s){if(v==='azar'){const d=alAzar(),a=document.getElementById('ah-pal'),b=document.getElementById('ah-pis');a.value=d.w;b.value=d.p;return}
    if(v==='pon'){const w=document.getElementById('ah-pal').value;if(!palOk(limpia(w))){avisa('Escribe una sola palabra, de entre 3 y 20 letras.');return}return {pon:w,pista:document.getElementById('ah-pis').value}}
    if(v==='di'){const w=limpia(document.getElementById('ah-di').value);if(!w){avisa('Escribe la palabra completa.');return}return {di:w}}},
  tecla:(s,k)=>{k=k.toUpperCase();return s.fase==='adv'&&k.length===1&&ABC.includes(k)&&!s.let.includes(k)?k:null},
  info:(s,p)=>s.pts[p]===1?'1 punto':s.pts[p]+' puntos',
  pinta(s,yo,u){
    const P=['<circle cx="70" cy="34" r="9"/>','<path d="M70 43v26"/>','<path d="M70 49l-12 11"/>','<path d="M70 49l12 11"/>','<path d="M70 69l-11 16"/>','<path d="M70 69l11 16"/>'];
    if(s.fase==='pon')return `<div class="ahor pon">${u.puede?`<h2>Escribe tu palabra secreta</h2><label>Palabra<input id="ah-pal" maxlength="20" autocomplete="off" autocapitalize="characters" spellcheck="false"></label><label>Pista (opcional)<input id="ah-pis" maxlength="30" autocomplete="off"></label><div class="fila"><button class="bt" ${du('azar')}>Palabra al azar</button><button class="bt pri" ${du('pon')}>Poner palabra</button></div>`:`<p class="vacio">${u.nom[s.pone]} está pensando la palabra…</p>`}</div>`;
    return `<div class="ahor"><div class="horca"><svg viewBox="0 0 110 104" role="img" aria-label="${s.fal} fallos de ${MAX}"><g fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${[['#0b0a12',9],['url(#gM)',6],['#ffffff80',1.1]].map(([c,w])=>`<path d="M10 97h50M24 97V8h46M24 28L42 8" stroke="${c}" stroke-width="${w}"/>`).join('')}<path d="M70 9v15" stroke="#e6d3b1" stroke-width="2.4"/><g stroke="#eef0ff">${P.slice(0,s.fal).map((x,i)=>`<g class="${i===s.fal-1?'nuevo':''}">${x}</g>`).join('')}</g></g></svg><p>Fallos: <b>${s.fal} de ${MAX}</b></p></div>
    <div class="pal"><p class="nota">${s.pista?`Pista: <b>${esc(s.pista)}</b>`:'Sin pista'}. Ronda ${Math.min(s.ronda+(s.fase==='adv'?1:0),s.tot)} de ${s.tot}</p>
    <div class="letras">${patron(s).split(' ').map(w=>`<span>${w.split('').map(c=>`<i>${c==='_'?'':esc(c)}</i>`).join('')}</span>`).join('')}</div>
    <div class="abc">${ABC.split('').map(l=>{const us=s.let.includes(l);return `<button class="${us?(s.mal.includes(l)?'mal':'bien'):''}" ${!us&&u.puede?dm(l):'disabled'}>${l}</button>`}).join('')}</div>
    ${u.puede?`<div class="fila"><input id="ah-di" maxlength="36" placeholder="¿Sabes la palabra?" aria-label="Palabra completa" autocomplete="off"><button class="bt" ${du('di')}>Decirla</button></div>`:s.pone===yo&&s.fase==='adv'?`<p class="nota">Tu palabra: <b>${esc(s.pal||'')}</b></p>`:''}</div></div>`}
};
JUEGOS.ahorcado._={DIC,limpia};
}
