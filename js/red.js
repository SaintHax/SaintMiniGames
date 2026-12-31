/* ======================= RED =======================
   Sin servidor propio, igual que El Gran Golpe: el navegador del anfitrión ejecuta la
   partida y los demás se conectan con WebRTC mediante PeerJS (servidor público de
   emparejamiento). Si la conexión directa no es posible, entra el relevo (relevo.js). El anfitrión valida todo y envía a cada uno solo lo que puede ver. */
const RED={rol:null,peer:null,con:{},host:null,cod:'',gente:[],visto:{},ultimo:0,lat:null,tok:null,intento:0,rel:null,sig:1,hereda:null};
/* Juegos con su propia forma de ir por la red (Garabato): JUEGOS[id].red */
const propio=()=>{const g=JUEGOS[M.id];return g&&g.red||null};
const huella=t=>{let h=5381;for(const c of String(t))h=(h*33^c.charCodeAt(0))>>>0;return h.toString(36)};
const miTok=()=>{try{const k='smg-tok'+(window.name||'');RED.tok=sessionStorage.getItem(k)||RED.tok||Math.random().toString(36).slice(2)+Date.now().toString(36);sessionStorage.setItem(k,RED.tok)}catch(e){RED.tok=RED.tok||Math.random().toString(36).slice(2)}return RED.tok};
const ICE={config:{iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302','stun:stun.cloudflare.com:3478']},{urls:['turn:eu-0.turn.peerjs.com:3478','turn:us-0.turn.peerjs.com:3478'],username:'peerjs',credential:'peerjsp'}],sdpSemantics:'unified-plan'}};
const VIA=new URLSearchParams(location.search).get('red'); // solo para pruebas: ?red=relevo o ?red=directa
const LATIDO=2000,MUERTO=9000,PREF='saintminigames-v2-';
const LIBS=['https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js','https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js'];
/* gente: [{id, tok, nom, fuera}]; el anfitrión es siempre gente[0], con id 'host' */
async function cargaPeer(){
  if(VIA==='relevo')throw new Error('solo relevo');
  if(window.Peer)return;
  for(const u of LIBS){try{await new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=no;document.head.append(s)});if(window.Peer)return}catch(e){}}
  throw new Error('No se ha podido cargar la parte online. Comprueba tu conexión a internet.');
}
const manda=(c,m)=>{if(c&&c.open)try{c.send(m)}catch(e){}};
/* Juegos en tiempo real: el anfitrión se lo manda a todos y el invitado, al anfitrión */
const mandaRt=d=>{if(RED.rol==='host')for(const c of Object.values(RED.con))manda(c,{t:'rt',d});else manda(RED.host,{t:'rt',d})};
const codigo=()=>rango(5).map(()=>elige([...'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'])).join('');
const limpiaNom=t=>String(t||'').replace(/\s+/g,' ').trim().slice(0,14)||'Invitado';
function redFuera(){
  const p=RED.peer,rel=RED.rel;clearInterval(RED.lat);
  if(RED.rol==='cliente')manda(RED.host,{t:'adios'});
  if(RED.rol==='host')for(const c of Object.values(RED.con))manda(c,{t:'cerrada'});
  Object.assign(RED,{rol:null,peer:null,con:{},host:null,cod:'',gente:[],visto:{},ultimo:0,intento:0,rel:null});
  setTimeout(()=>{if(p)try{p.destroy()}catch(e){}if(rel)rel.cierra()},150);luz();
}
/* ---------- Anfitrión ---------- */
/* La sala se abre a la vez por las dos vías: vale con que funcione una */
/* pre: {cod, gente} si se sigue con una sala cuyo anfitrión se ha ido */
async function creaSala(nom,alAbrir,alFallar,pre){
  RED.rol='host';const cod=RED.cod=pre?pre.cod:codigo();RED.con={};RED.host=null;RED.gente=pre?pre.gente:[{id:'host',nom:limpiaNom(nom),n:1}];RED.gente[0].tok=miTok();RED.gente[0].av=AVA.mio();RED.sig=Math.max(...RED.gente.map(g=>g.n))+1;luz();
  const mia=()=>RED.rol==='host'&&RED.cod===cod;let abierta=false;
  const lista=()=>{if(mia()&&!abierta){abierta=true;clearTimeout(lim);alAbrir()}};
  const lim=setTimeout(()=>{if(mia()&&!abierta){redFuera();alFallar('No se ha podido crear la sala. Comprueba tu conexión a internet e inténtalo de nuevo.')}},25000);
  const entra=c=>{
    c.on('open',()=>{RED.con[c.peer]=c;RED.visto[c.peer]=Date.now()});
    c.on('data',m=>{RED.visto[c.peer]=Date.now();if(m&&typeof m==='object')hostRecibe(c,m)});
    c.on('close',()=>hostPierde(c));c.on('error',()=>{})};
  const directa=async()=>{
    try{await cargaPeer()}catch(e){if(mia()&&VIA!=='relevo')setTimeout(()=>{if(mia())directa()},8000);return}
    if(!mia())return;const peer=RED.peer=new Peer(PREF+cod,ICE);
    peer.on('open',lista);peer.on('connection',entra);
    peer.on('disconnected',()=>setTimeout(()=>{if(RED.peer===peer&&!peer.destroyed)try{peer.reconnect()}catch(e){}},1500));
    peer.on('close',()=>setTimeout(()=>{if(mia()&&RED.peer===peer)directa()},5000));
    peer.on('error',e=>{if(RED.peer===peer&&e.type==='unavailable-id'&&!peer.destroyed)peer.destroy()})};
  const relevo=async()=>{
    const rc={}; // invitados que llegan por el relevo
    const rel=await RELEVO.abre(cod,'host',(de,m,i)=>{
      if(!mia()||!m||typeof m!=='object')return;const id='r-'+de;
      if(m.t==='toc')return rel.manda(de,{t:'toc'},i);
      let c=rc[id];if(!c||!c.open){if(m.t!=='hola')return m.t==='adios'?0:rel.manda(de,{t:'quien'},i);c=rc[id]={peer:id,open:true,via:i,send(x){rel.manda(de,x,this.via)},close(){this.open=false;delete rc[id]}};RED.con[id]=c}
      c.via=i;RED.visto[id]=Date.now();hostRecibe(c,m)},lista);
    if(!mia())return rel.cierra();RED.rel=rel;if(rel.listo())lista()};
  directa();if(VIA!=='directa')relevo().catch(()=>{});
  clearInterval(RED.lat);let tic=Date.now();
  RED.lat=setInterval(()=>{const ya=Date.now();
    if(ya-tic>LATIDO*2.5)for(const k in RED.visto)RED.visto[k]=ya; // el móvil ha estado en pausa: nadie se ha ido
    tic=ya;for(const c of Object.values(RED.con)){
    if(ya-(RED.visto[c.peer]||0)>MUERTO){try{c.close()}catch(e){}hostPierde(c);continue}
    manda(c,{t:'ping'})}},LATIDO);
}
function hostRecibe(c,m){
  if(RED.rol!=='host')return;
  if(m.t==='hola'){
    const tok=String(m.tok||'').slice(0,40),pr=propio();let g=tok&&RED.gente.find(x=>x.id!=='host'&&(x.tok===tok||!x.tok&&x.h===huella(tok)));if(g){g.tok=tok;if(AVA.vale(m.av))g.av=m.av}
    if(g&&g.id===c.peer&&!g.fuera){salaCambia();if(M.s)enviaEstado(c.peer);return}
    if(g){const viejo=RED.con[g.id];if(viejo&&viejo!==c){delete RED.con[g.id];try{viejo.close()}catch(e){}}
      const antes=g.id;g.id=c.peer;g.fuera=false;M.jug.forEach(j=>{if(j.red===antes)j.red=c.peer});avisa(g.nom+' ha vuelto')}
    else{if(RED.gente.filter(x=>!x.fuera).length>=(pr?pr.max:Math.max(12,JUEGOS[M.id]?.max||0))){manda(c,{t:'error',x:'La sala está llena.'});return}
      let nom=limpiaNom(m.nom),b=nom,k=2;while(RED.gente.some(x=>x.nom===nom))nom=b.slice(0,11)+' '+k++;
      RED.gente.push(g={id:c.peer,tok,nom,n:RED.sig++,av:AVA.vale(m.av)?m.av:undefined});avisa(nom+' ha entrado en la sala')}
    salaCambia();if(pr)pr.entra(g);if(M.s)cambio(true);return}
  if(m.t==='gb'||m.t==='gp'){const g=RED.gente.find(x=>x.id===c.peer);if(g&&propio())propio().dato(g,m);return}
  if(m.t==='act'){const p=M.jug.findIndex(j=>j.red===c.peer);if(p<0||!M.s||!juega(p,m.m))enviaEstado(c.peer);return}
  if(m.t==='rt'){const p=M.jug.findIndex(j=>j.red===c.peer);if(p>=0&&M.s&&J().rt)J().rt(p,m.d);return}
  if(m.t==='av'){const g=RED.gente.find(x=>x.id===c.peer);if(g&&AVA.vale(m.av)){g.av=m.av;salaCambia()}return}
  if(m.t==='adios')hostPierde(c,true);
}
function hostPierde(c,adrede){
  if(!RED.con[c.peer]||RED.con[c.peer]!==c)return;delete RED.con[c.peer];delete RED.visto[c.peer];
  const g=RED.gente.find(x=>x.id===c.peer);if(!g)return;
  const juega=M.s&&!M.s.over&&M.jug.some(j=>j.red===c.peer);
  if(propio()&&propio().pierde(g))avisa(g.nom+' se ha desconectado');
  else if(juega){g.fuera=true;avisa(`${g.nom} se ha desconectado: la CPU juega por esa persona`)}
  else{RED.gente=RED.gente.filter(x=>x!==g);avisa(g.nom+' ha salido de la sala')}
  salaCambia();if(M.s)cambio(true);
}
const fuera=j=>!!j.red&&j.red!=='host'&&!RED.con[j.red];
/* Avatar nuevo estando en una sala */
function avaCambia(av){if(RED.rol==='host'){RED.gente[0].av=av;salaCambia()}else manda(RED.host,{t:'av',av})}
/* Cambios en la sala: el anfitrión redibuja y avisa a todos */
function salaCambia(){
  if(RED.rol!=='host')return;
  const x={t:'sala',cod:RED.cod,gente:RED.gente.map(g=>({nom:g.nom,av:g.av,fuera:g.fuera,i:g.n,h:propio()?huella(g.tok):undefined})),id:M.id,ops:M.ops,nivel:M.nivel,cpus:M.cpus,bots:propio()?undefined:botsSala().slice(0,M.cpus),jugando:!!M.s||!!propio()&&propio().activa()};
  for(const c of Object.values(RED.con))manda(c,{...x,yo:RED.gente.findIndex(g=>g.id===c.peer)});
  if(M.pant==='sala')verSala();
}
function enviaEstado(solo){
  if(RED.rol!=='host'||!M.s)return;const g=JUEGOS[M.id];
  const jug=M.jug.map(j=>({nom:j.nom,av:j.av,cpu:j.cpu,fuera:fuera(j)}));
  for(const c of Object.values(RED.con)){if(solo&&c.peer!==solo)continue;
    const yo=M.jug.findIndex(j=>j.red===c.peer),s=copia(M.s);
    manda(c,{t:'estado',id:M.id,s:g.vista?g.vista(s,yo):s,yo,jug,marc:M.marc,n:M.num})}
}
/* ---------- Invitado ---------- */
async function entraSala(cod,nom,alFallar){
  cod=String(cod||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
  if(cod.length!==5)return alFallar('El código de la sala tiene 5 letras o números.');
  miTok();
  clearInterval(RED.lat);RED.rol='cliente';RED.cod=cod;RED.host=null;const yo=RED.vez={};luz(); // cada intento tiene su propia marca
  let dentro=false,muerto=false,peer=null,rel=null,relojes=[];const mia=()=>!muerto&&RED.vez===yo&&RED.rol==='cliente';
  const suelta=()=>{muerto=true;clearInterval(RED.lat);relojes.forEach(clearInterval);const p=peer,q=rel;setTimeout(()=>{if(p)try{p.destroy()}catch(e){}if(q)q.cierra()},200)};
  const cae=txt=>{ // si ya había entrado, lo intenta durante un par de minutos
    if(!mia())return;suelta();if(dentro&&propio())return propio().relevo(null,cod,nom,alFallar);
    if((dentro||RED.intento||RED.host)&&RED.intento<4){RED.intento++;avisa('Conexión perdida. Reconectando…');setTimeout(()=>{if(RED.vez===yo&&RED.rol==='cliente')entraSala(cod,nom,alFallar)},1000);return}
    redFuera();alFallar(txt)};
  if(RED.hereda)relojes.push(setTimeout(()=>{if(mia()&&!RED.host&&propio()){suelta();propio().asciende(cod,nom,alFallar)}},RED.hereda.ms));
  relojes.push(setTimeout(()=>{if(mia()&&!dentro&&M.pant==='espera'){const e=$('.espera p');if(e)e.textContent='Buscando la sala… Quien la ha creado debe tener el juego abierto en pantalla.'}},8000));
  relojes.push(setTimeout(()=>{if(!dentro)cae(`No aparece la sala ${cod}. Comprueba el código y que quien la ha creado tenga el juego abierto en pantalla.`)},45000));
  const recibe=m=>{if(!mia()||!m)return;RED.ultimo=Date.now();
    if(dentro&&propio()&&(m.t==='muda'||m.t==='cerrada')){suelta();return propio().relevo(m,cod,nom,alFallar)}
    if(m.t==='gb'||m.t==='gp'){if(propio())propio().deHost(m);return}
    if(m.t==='error'||m.t==='cerrada'){suelta();redFuera();return alFallar(m.t==='error'?String(m.x):'El anfitrión ha cerrado la sala.')}
    if(m.t==='quien')return manda(RED.host,{t:'hola',nom,tok:RED.tok,av:AVA.mio()});
    if(m.t==='rt'){if(M.s&&M.pant==='mesa'&&J().rt)J().rt(-1,m.d);return}
    if(m.t==='sala'||m.t==='estado'){dentro=true;RED.intento=0;RED.hereda=null;clienteRecibe(m)}};
  /* gana la primera vía que responde */
  const elegida=c=>{if(!mia()||RED.host)return false;RED.host=c;RED.ultimo=Date.now();manda(c,{t:'hola',nom,tok:RED.tok,av:AVA.mio()});let tic=Date.now();
    RED.lat=setInterval(()=>{const ya=Date.now();if(ya-tic>LATIDO*2.5)RED.ultimo=ya;tic=ya;
      if(ya-RED.ultimo>MUERTO+3000)return cae('El anfitrión no responde.');manda(c,{t:'ping'});if(!dentro)manda(c,{t:'hola',nom,tok:RED.tok,av:AVA.mio()})},LATIDO);return true},cierraRel=()=>{if(rel)rel.cierra()};
  const directa=async()=>{try{await cargaPeer()}catch(e){return}if(!mia())return;
    peer=RED.peer=new Peer(ICE);let prueba=null;
    const llama=()=>{if(!mia()||RED.host||peer.destroyed||peer.disconnected)return;const c=peer.connect(PREF+cod,{reliable:true,serialization:'json'});if(!c)return;if(prueba)try{prueba.close()}catch(e){}prueba=c;
      c.on('open',()=>{if(elegida(c))cierraRel();else if(RED.host!==c)try{c.close()}catch(e){}});
      c.on('data',m=>{if(RED.host===c)recibe(m)});c.on('close',()=>{if(RED.host===c)cae('Se ha perdido la conexión con el anfitrión.')});c.on('error',()=>{})};
    peer.on('open',()=>{llama();relojes.push(setInterval(llama,12000))});
    peer.on('error',e=>{if(e.type==='peer-unavailable'&&mia()&&!RED.host)relojes.push(setTimeout(llama,3000))});
    peer.on('disconnected',()=>setTimeout(()=>{if(mia()&&!peer.destroyed)try{peer.reconnect()}catch(e){}},1500))};
  const relevo=async()=>{let c=null;const id=RELEVO.azarId();
    rel=await RELEVO.abre(cod,id,(de,m,i)=>{if(!mia()||de!=='host'||!m)return;
      if(!c&&m.t==='toc'){c={peer:'host',open:true,via:i,send(x){rel.manda('host',x,this.via)},close(){this.open=false}};if(!elegida(c)){c.open=false}return}
      if(c&&RED.host===c){c.via=i;recibe(m)}});
    if(!mia()||RED.host)return rel.cierra();RED.rel=rel;
    relojes.push(setInterval(()=>{if(!mia())return;if(!RED.host)rel.manda('host',{t:'toc'})},1500))};
  if(VIA!=='relevo')directa();
  /* la directa tiene unos segundos de ventaja porque es más rápida jugando */
  if(VIA!=='directa')relojes.push(setTimeout(()=>{if(mia()&&!RED.host)relevo().catch(()=>{})},VIA==='relevo'?0:3000));
}
/* Al volver al juego desde otra aplicación: recupera las conexiones que el móvil haya cortado */
let vigilia=null;
async function luz(){ // mantiene la pantalla encendida mientras hay sala
  if(!RED.rol){if(vigilia){vigilia.release().catch(()=>{});vigilia=null}return}
  if(!navigator.wakeLock||document.hidden||vigilia)return;try{const v=vigilia=await navigator.wakeLock.request('screen');v.addEventListener('release',()=>{if(vigilia===v)vigilia=null});if(!RED.rol)luz()}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.hidden||!RED.rol)return;luz();
  const p=RED.peer;if(p&&!p.destroyed&&p.disconnected)try{p.reconnect()}catch(e){}if(RED.rel)RED.rel.despierta()});
addEventListener('pagehide',()=>{if(RED.rol==='host'&&!(propio()&&propio().cede()))for(const c of Object.values(RED.con))manda(c,{t:'cerrada'})});
addEventListener('beforeunload',e=>{if(RED.rol==='host'&&RED.gente.length>1){e.preventDefault();e.returnValue=''}});
