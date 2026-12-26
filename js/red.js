/* ======================= RED =======================
   Sin servidor propio, igual que El Gran Golpe: el navegador del anfitrión ejecuta la
   partida y los demás se conectan con WebRTC mediante PeerJS (servidor público de
   emparejamiento). El anfitrión valida todo y envía a cada uno solo lo que puede ver. */
const RED={rol:null,peer:null,con:{},host:null,cod:'',gente:[],visto:{},ultimo:0,lat:null,tok:null,intento:0};
const LATIDO=2000,MUERTO=9000,PREF='saintminigames-v2-';
const LIBS=['https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js','https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js'];
/* gente: [{id, tok, nom, fuera}]; el anfitrión es siempre gente[0], con id 'host' */
async function cargaPeer(){
  if(window.Peer)return;
  for(const u of LIBS){try{await new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=no;document.head.append(s)});if(window.Peer)return}catch(e){}}
  throw new Error('No se ha podido cargar la parte online. Comprueba tu conexión a internet.');
}
const manda=(c,m)=>{if(c&&c.open)try{c.send(m)}catch(e){}};
const codigo=()=>rango(5).map(()=>elige([...'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'])).join('');
const limpiaNom=t=>String(t||'').replace(/\s+/g,' ').trim().slice(0,14)||'Invitado';
function redFuera(){
  const p=RED.peer;clearInterval(RED.lat);
  if(RED.rol==='cliente')manda(RED.host,{t:'adios'});
  if(RED.rol==='host')for(const c of Object.values(RED.con))manda(c,{t:'cerrada'});
  Object.assign(RED,{rol:null,peer:null,con:{},host:null,cod:'',gente:[],visto:{},ultimo:0,intento:0});
  if(p)setTimeout(()=>{try{p.destroy()}catch(e){}},150);
}
/* ---------- Anfitrión ---------- */
async function creaSala(nom,alAbrir,alFallar,vez=0){
  try{await cargaPeer()}catch(e){return alFallar(e.message)}
  RED.rol='host';RED.cod=codigo();RED.gente=[{id:'host',nom:limpiaNom(nom)}];
  const peer=RED.peer=new Peer(PREF+RED.cod);let abierta=false;
  peer.on('open',()=>{if(RED.peer!==peer||abierta)return;abierta=true;alAbrir()});
  peer.on('connection',c=>{
    c.on('open',()=>{RED.con[c.peer]=c;RED.visto[c.peer]=Date.now()});
    c.on('data',m=>{RED.visto[c.peer]=Date.now();if(m&&typeof m==='object')hostRecibe(c,m)});
    c.on('close',()=>hostPierde(c));c.on('error',()=>{});
  });
  peer.on('disconnected',()=>setTimeout(()=>{if(RED.peer===peer&&!peer.destroyed)try{peer.reconnect()}catch(e){}},1500));
  peer.on('error',e=>{if(RED.peer!==peer||abierta)return;
    if(e.type==='unavailable-id'&&vez<4){peer.destroy();return creaSala(nom,alAbrir,alFallar,vez+1)}
    redFuera();alFallar('No se ha podido crear la sala ('+e.type+'). Inténtalo de nuevo.')});
  clearInterval(RED.lat);
  RED.lat=setInterval(()=>{for(const c of Object.values(RED.con)){
    if(Date.now()-(RED.visto[c.peer]||0)>MUERTO){try{c.close()}catch(e){}hostPierde(c);continue}
    manda(c,{t:'ping'})}},LATIDO);
}
function hostRecibe(c,m){
  if(RED.rol!=='host')return;
  if(m.t==='hola'){
    const tok=String(m.tok||'').slice(0,40);let g=tok&&RED.gente.find(x=>x.tok===tok);
    if(g){const viejo=RED.con[g.id];if(viejo&&viejo!==c){delete RED.con[g.id];try{viejo.close()}catch(e){}}
      const antes=g.id;g.id=c.peer;g.fuera=false;M.jug.forEach(j=>{if(j.red===antes)j.red=c.peer});avisa(g.nom+' ha vuelto')}
    else{if(RED.gente.length>=12){manda(c,{t:'error',x:'La sala está llena.'});return}
      let nom=limpiaNom(m.nom),b=nom,k=2;while(RED.gente.some(x=>x.nom===nom))nom=b.slice(0,11)+' '+k++;
      RED.gente.push({id:c.peer,tok,nom});avisa(nom+' ha entrado en la sala')}
    salaCambia();if(M.s)cambio(true);return}
  if(m.t==='act'){const p=M.jug.findIndex(j=>j.red===c.peer);if(p<0||!M.s||!juega(p,m.m))enviaEstado(c.peer);return}
  if(m.t==='adios')hostPierde(c,true);
}
function hostPierde(c,adrede){
  if(!RED.con[c.peer]||RED.con[c.peer]!==c)return;delete RED.con[c.peer];delete RED.visto[c.peer];
  const g=RED.gente.find(x=>x.id===c.peer);if(!g)return;
  const juega=M.s&&!M.s.over&&M.jug.some(j=>j.red===c.peer);
  if(juega){g.fuera=true;avisa(`${g.nom} se ha desconectado: la CPU juega por esa persona`)}
  else{RED.gente=RED.gente.filter(x=>x!==g);avisa(g.nom+' ha salido de la sala')}
  salaCambia();if(M.s)cambio(true);
}
const fuera=j=>!!j.red&&j.red!=='host'&&!RED.con[j.red];
/* Cambios en la sala: el anfitrión redibuja y avisa a todos */
function salaCambia(){
  if(RED.rol!=='host')return;
  const x={t:'sala',cod:RED.cod,gente:RED.gente.map(g=>({nom:g.nom,fuera:g.fuera})),id:M.id,ops:M.ops,nivel:M.nivel,cpus:M.cpus,jugando:!!M.s};
  for(const c of Object.values(RED.con))manda(c,{...x,yo:RED.gente.findIndex(g=>g.id===c.peer)});
  if(M.pant==='sala')verSala();
}
function enviaEstado(solo){
  if(RED.rol!=='host'||!M.s)return;const g=JUEGOS[M.id];
  const jug=M.jug.map(j=>({nom:j.nom,cpu:j.cpu,fuera:fuera(j)}));
  for(const c of Object.values(RED.con)){if(solo&&c.peer!==solo)continue;
    const yo=M.jug.findIndex(j=>j.red===c.peer),s=copia(M.s);
    manda(c,{t:'estado',id:M.id,s:g.vista?g.vista(s,yo):s,yo,jug,marc:M.marc,n:M.num})}
}
/* ---------- Invitado ---------- */
async function entraSala(cod,nom,alFallar){
  cod=String(cod||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
  if(cod.length!==5)return alFallar('El código de la sala tiene 5 letras o números.');
  try{await cargaPeer()}catch(e){return alFallar(e.message)}
  try{RED.tok=sessionStorage.getItem('smg-tok')||Math.random().toString(36).slice(2)+Date.now().toString(36);sessionStorage.setItem('smg-tok',RED.tok)}catch(e){RED.tok=RED.tok||Math.random().toString(36).slice(2)}
  RED.rol='cliente';RED.cod=cod;let dentro=false,muerto=false;
  const peer=RED.peer=new Peer();clearInterval(RED.lat);
  const cae=txt=>{ // reintenta unas cuantas veces antes de rendirse
    if(muerto||RED.peer!==peer)return;muerto=true;clearInterval(RED.lat);clearTimeout(lim);try{peer.destroy()}catch(e){}
    if((dentro||RED.intento)&&RED.intento<6){RED.intento++;avisa('Conexión perdida. Reconectando…');setTimeout(()=>{if(RED.peer===peer)entraSala(cod,nom,alFallar)},1500);return}
    redFuera();alFallar(txt)};
  const lim=setTimeout(()=>{if(!dentro)cae('No se ha podido conectar con la sala. En algunas redes muy cerradas (empresa o universidad) puede fallar.')},20000);
  peer.on('open',()=>{const c=RED.host=peer.connect(PREF+cod,{reliable:true,serialization:'json'});
    c.on('open',()=>{manda(c,{t:'hola',nom,tok:RED.tok});RED.ultimo=Date.now();
      RED.lat=setInterval(()=>{if(Date.now()-RED.ultimo>MUERTO+3000)return cae('El anfitrión no responde.');manda(c,{t:'ping'})},LATIDO)});
    c.on('data',m=>{if(RED.peer!==peer||!m)return;RED.ultimo=Date.now();
      if(m.t==='error'){muerto=true;redFuera();return alFallar(String(m.x))}
      if(m.t==='cerrada'){muerto=true;redFuera();return alFallar('El anfitrión ha cerrado la sala.')}
      if(m.t==='sala'||m.t==='estado'){dentro=true;clearTimeout(lim);RED.intento=0;clienteRecibe(m)}});
    c.on('close',()=>cae('Se ha perdido la conexión con el anfitrión.'))});
  peer.on('error',e=>cae(e.type==='peer-unavailable'?'No hay ninguna sala abierta con ese código.':'Error de red ('+e.type+').'));
}
addEventListener('pagehide',()=>{if(RED.rol==='host')for(const c of Object.values(RED.con))manda(c,{t:'cerrada'})});
addEventListener('beforeunload',e=>{if(RED.rol==='host'&&RED.gente.length>1){e.preventDefault();e.returnValue=''}});
