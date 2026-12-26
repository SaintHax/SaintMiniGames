/* ======================= RELEVO =======================
   Segunda vía del online. Algunas redes móviles no dejan que dos navegadores hablen
   directamente; en ese caso los mensajes pasan por servidores públicos de mensajería (MQTT
   sobre WebSocket). Van cifrados con una clave que sale del código de la sala. */
const BUZONES=[['wss://broker.hivemq.com:8884/mqtt'],['wss://broker.emqx.io:8084/mqtt'],['wss://broker-cn.emqx.io:8084/mqtt'],['wss://test.mosquitto.org:8081/mqtt']];
const RELEVO=(()=>{
  const te=new TextEncoder(),td=new TextDecoder(),azarId=()=>Math.random().toString(36).slice(2,12)+Date.now().toString(36);
  const une=l=>{const r=new Uint8Array(l.reduce((a,x)=>a+x.length,0));let i=0;for(const x of l){r.set(x,i);i+=x.length}return r};
  const cad=t=>{const b=te.encode(t);return une([[b.length>>8,b.length&255],b])};
  const paq=(tipo,cuerpo)=>{const l=[tipo];let n=cuerpo.length;do{let b=n%128;n=n/128|0;l.push(n?b|128:b)}while(n);return une([l,cuerpo])};
  /* Un servidor: se conecta, se suscribe y vuelve solo si se corta */
  function buzon([url,usu,cla],tema,alRecibir,alListo){
    let ws=null,listo=false,fin=false,buf=new Uint8Array(0),pin=0,espera=1500,visto=0;
    const abre=()=>{if(fin)return;buf=new Uint8Array(0);let w;try{w=ws=new WebSocket(url,'mqtt')}catch(e){return}w.binaryType='arraybuffer';
      const lim=setTimeout(()=>{if(!listo)w.close()},10000);
      w.onopen=()=>w.send(paq(0x10,une([cad('MQTT'),[4,usu?0xC2:2,0,40],cad('smg'+azarId().slice(0,16)),...(usu?[cad(usu),cad(cla)]:[])])));
      w.onmessage=e=>{if(w!==ws)return;visto=Date.now();buf=une([buf,new Uint8Array(e.data)]);
        for(;;){if(buf.length<2)return;let n=0,m=1,i=1,b;do{if(i>=buf.length)return;b=buf[i++];n+=(b&127)*m;m*=128}while(b&128);
          if(buf.length<i+n)return;const t=buf[0]>>4,c=buf.slice(i,i+n);buf=buf.slice(i+n);
          if(t===2){if(c[1])return w.close();w.send(paq(0x82,une([[0,1],cad(tema),[0]])))}
          else if(t===9){if(c[2]===128)return w.close();listo=true;espera=1500;alListo&&alListo()}
          else if(t===3){const k=c[0]<<8|c[1];alRecibir(c.slice(2+k))}}};
      w.onclose=()=>{clearTimeout(lim);if(w!==ws)return;listo=false;if(!fin){setTimeout(()=>{if(w===ws)abre()},espera);espera=Math.min(espera*2,15000)}};
      w.onerror=()=>{}};
    abre();pin=setInterval(()=>{if(!listo)return;if(Date.now()-visto>45000)return ws.close();try{ws.send(new Uint8Array([0xC0,0]))}catch(e){}},15000);
    return {get listo(){return listo},manda(t,d){if(!listo)return false;try{ws.send(paq(0x30,une([cad(t),d])));return true}catch(e){return false}},
      despierta(){if(!fin&&(!ws||ws.readyState>1)){espera=1500;abre()}},cierra(){fin=true;listo=false;clearInterval(pin);const w=ws;ws=null;setTimeout(()=>{try{w.close()}catch(e){}},300)}}}
  async function claves(cod){
    const b=await crypto.subtle.importKey('raw',te.encode(PREF+cod),'PBKDF2',false,['deriveBits']);
    const r=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:te.encode('saintminigames'),iterations:100000},b,384));
    return {tema:'smg/'+[...r.slice(0,16)].map(x=>x.toString(16).padStart(2,'0')).join(''),k:await crypto.subtle.importKey('raw',r.slice(16),'AES-GCM',false,['encrypt','decrypt'])}}
  /* yo: nombre propio en la sala ('host' para el anfitrión). alLlegar(de, mensaje, i): i es el servidor por el que ha venido */
  async function abre(cod,yo,alLlegar,alListo){
    if(!window.crypto||!crypto.subtle||!window.WebSocket)throw new Error('sin relevo');
    const {tema,k}=await claves(cod),vistos=new Set();let n=0,cola=Promise.resolve(),entra=Promise.resolve(),fin=false;
    const L=BUZONES.map((b,i)=>buzon(b,`${tema}/${yo}`,d=>{entra=entra.then(async()=>{let x;try{x=JSON.parse(td.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:d.slice(0,12)},k,d.slice(12))))}catch(e){return}
      if(fin||!x||x.a!==yo||vistos.has(x.i))return;vistos.add(x.i);if(vistos.size>600)vistos.delete(vistos.values().next().value);try{alLlegar(x.de,x.m,i)}catch(e){console.error(e)}})},alListo));
    const serie=azarId();
    return {listo:()=>L.some(x=>x.listo),esta:i=>L[i].listo,
      /* i = servidor concreto; sin él, por todos los que estén abiertos */
      manda(a,m,i){const t=JSON.stringify({de:yo,a,m,i:serie+n++});cola=cola.then(async()=>{const iv=crypto.getRandomValues(new Uint8Array(12));
        const d=une([iv,new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},k,te.encode(t)))]);if(i>=0&&L[i].manda(`${tema}/${a}`,d))return;for(const x of L)x.manda(`${tema}/${a}`,d)}).catch(()=>{})},
      despierta(){L.forEach(x=>x.despierta())},cierra(){cola.then(()=>{fin=true;L.forEach(x=>x.cierra())})}}}
  return {abre,azarId};
})();
