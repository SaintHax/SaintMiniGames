/* ================= Garabato: pantallas y conexión =================
   Usa las salas de red.js. El anfitrión tiene el motor (MOT) y juega con la misma vista que recibe cualquier otra persona. */
const GB=(()=>{
  const C16=['#00e5ff','#ff2bd6','#ffb61f','#2ee89a','#9d6bff','#ff6a3d','#2f8bff','#ff3b5c','#b8f03c','#ff9ad5','#12c9c0','#d8a26a','#c9d1ff','#e6e04a','#b04bd8','#7fd0a0'],RX=['😂','❤️','👏','😮','🤣','🔥','💀'],RXN=['Risa','Me encanta','Aplauso','Sorpresa','Me parto','Increíble','Desastre'];
  let MOT=null,reloj=null,V=null,dibs={},L=null,desf=0,mejor=1e9,tHora=0,chat=[],partes={},np=0,mudoPrev=0,para=[],legado=null,faltaT=0,dichos='',mostrarJ=false,ruleta=0;
  const cj=p=>C16[(p-1)%16],host=()=>RED.rol==='host',ahora=()=>Date.now()+(host()?0:desf),jug=p=>V&&V.jug.find(j=>j.i===p),nom=p=>esc((jug(p)||{n:'?'}).n),AV={},ava=p=>{const g=(host()?RED.gente:SALA&&SALA.gente||[]).find(g=>(host()?g.n:g.i)===p);if(g&&g.av)AV[p]=g.av;return AVA.cara(AV[p],(jug(p)||{n:g?g.nom:'?'}).n)},noms=l=>l.map(nom).join(l.length>2?', ':' y ');
  const S={bien:[[660,0,.08],[880,.07,.08],[1175,.14,.16]],ac:[[520,0,.06],[660,.06,.08]],casi:[[440,0,.07],[415,.08,.1]],tic:[[880,0,.03]],fin:[[392,0,.1],[330,.1,.16]],pal:[[600,0,.05],[760,.05,.07]],voto:[[500,0,.06]],entra:[[440,0,.06],[587,.07,.1]],ya:[[523,0,.08],[784,.09,.16]],rul:[[1000,0,.015]]};
  const COMP=m=>['adivina','caos','relampago','duelo','memoria'].includes(m);

  /* ---------- Mensajes: los grandes van a trozos, porque el canal directo no admite más de 16 KB ---------- */
  function envia(c,m){const s=JSON.stringify(m);if(s.length<6000)return manda(c,{t:'gb',x:m});const i=++np,n=Math.ceil(s.length/6000);for(let k=0;k<n;k++)manda(c,{t:'gp',i,k,n,x:s.slice(k*6000,k*6000+6000)})}
  function arma(m,de){if(m.t==='gb')return m.x;if(!(m.n>0&&m.n<2000))return null;const c=de+'|'+m.i,a=partes[c]=partes[c]||{l:[],q:0};if(a.l[m.k]===undefined){a.l[m.k]=String(m.x);a.q++}if(a.q<m.n)return null;delete partes[c];try{return JSON.parse(a.l.join(''))}catch(e){return null}}
  const di=m=>{if(host()){if(MOT)MOT.recibe(RED.gente[0].n,JSON.parse(JSON.stringify(m)))}else envia(RED.host,m)},haz=(q,v,mas)=>di({k:'a',q,v,...mas});
  const env={ahora:()=>Date.now(),yo:()=>RED.gente[0].n,gente:()=>RED.gente.filter(g=>!g.fuera).map(g=>g.n),nombres:()=>RED.gente.filter(g=>!g.fuera).slice(0,GBMAX).map(g=>({i:g.n,n:g.nom})),
    manda(p,m){const g=RED.gente.find(g=>g.n===p);if(!g)return;if(g.id==='host'){const s=JSON.stringify(m);queueMicrotask(()=>recibe(JSON.parse(s)))}else envia(RED.con[g.id],m)}};
  function arranca(){if(!MOT)MOT=GBMOTOR(env);clearInterval(reloj);reloj=setInterval(late,200)}
  function late(){ // un único reloj para todo
    if(!RED.rol||M.id!=='garabato'){fuera();return}
    if(host()&&MOT)MOT.tic();
    if(!host()&&Date.now()-tHora>4000&&RED.host){tHora=Date.now();di({k:'h',a:Date.now()})}
    if(V&&M.pant==='gb'){tiempo();if(V.ds.some(i=>!dibs[i])){if(!faltaT)faltaT=Date.now();else if(Date.now()-faltaT>1800){faltaT=Date.now();V.ds.filter(i=>!dibs[i]).forEach(d=>di({k:'pd',d}))}}else faltaT=0}}
  function fuera(){clearInterval(reloj);reloj=null;MOT=null;V=null;dibs={};partes={};chat=[];suelta();desf=0;mejor=1e9;legado=null}
  function suelta(){if(L){L.cierra();L=null}para.forEach(f=>f());para=[]}

  function recibe(m){
    if(!m||M.id!=='garabato')return;
    if(m.k==='v'){llega(m);return}
    if(m.k==='h'){const t=Date.now(),r=t-m.a;if(r<mejor+30){mejor=Math.min(mejor+5,r);desf=m.h-(m.a+r/2)}if(V&&m.rev>=0&&m.rev!==V.rev){const v=m.rev;setTimeout(()=>{if(V&&V.rev<v)di({k:'pv'})},700)}return}
    if(m.k==='dib'){const d=GBC.abre(m.d),a=dibs[d.i];if(a&&L&&L.cfg.dib===a){const mio=L.cfg.yo;if(L.cfg.toca&&d.i&&!m.fin)for(const o of a.o)if(o.a===mio&&!d.o.some(q=>q.i===o.i))d.o.push(o);a.o=d.o;L.rehaz()}else dibs[d.i]=d;if(a&&!L)dibs[d.i]=d;if(V&&V.ds.includes(d.i)&&M.pant==='gb'&&V.ds.every(i=>dibs[i]))monta(V);else if(d.i===0)pizarra();return}
    if(m.k==='rep'){if(L&&L.repite)L.repite(m.i);return}
    if(m.k==='c')return dicho(m);if(m.k==='r')return flota(m);if(m.k==='leg'){legado=m.c;return}
    const d=dibs[m.d];if(!d)return;
    if(m.k==='m'){const q=GBC.lee(m.p);let o=d.o.find(o=>o.i===m.i);if(!o){if(m.o>0)return di({k:'pd',d:m.d});o={i:m.i,a:m.a,c:m.c,g:m.g,p:[]};if(m.e)o.e=1;if(m.s!==undefined)o.s=m.s;d.o.push(o);if(m.u){o.u=m.u;ordena(d)}}if(m.o>o.p.length)return di({k:'pd',d:m.d});o.p.push(...q.slice(o.p.length-m.o))}
    else if(m.k==='f'){if(!d.o.some(o=>o.i===m.i)){d.o.push({i:m.i,a:m.a,c:m.c,u:m.u,r:GBC.lee(m.r),...(m.s===undefined?{}:{s:m.s})});if(m.u)ordena(d)}}
    else if(m.k==='u'){const o=d.o.find(o=>o.i===m.i);if(o){o.u=m.u;ordena(d)}return}
    else if(m.k==='x'){for(const o of d.o)if(m.l.includes(o.i))o.x=m.x;if(L&&L.cfg.dib===d)L.rehaz();return}
    else if(m.k==='q'){d.o=d.o.filter(o=>!m.l.includes(o.i));if(L&&L.cfg.dib===d)L.rehaz();return}
    if(L&&L.cfg.dib===d)L.llega()}

  function ordena(d){const l=[...d.o].sort((a,b)=>(a.u||1e9)-(b.u||1e9));if(l.some((o,i)=>o!==d.o[i])){d.o=l;if(L&&L.cfg.dib===d)L.rehaz()}}

  /* ================= Sala ================= */
  const cfg=()=>({...GBCFG,...M.ops});
  let propias=[],mas=false;
  function elige_(){ // desde la portada: nombre y crear sala o entrar
    M.id='garabato';pon(`<div class="barra"><button class="ic" id="atras" aria-label="Volver">${IC.atras}</button><h1>Garabato</h1><button class="ic" id="ayuda">Reglas</button></div>
    <main class="prep"><div class="dib"><svg viewBox="0 0 160 110" aria-hidden="true">${ARTE.garabato}</svg></div><div class="panel gb-pre"><div class="op"><span>Tu nombre y avatar</span><div class="yo">${AVA.boton()}<input id="nom" maxlength="14" value="${esc(lee('nom',''))}" placeholder="Jugador 1" aria-label="Tu nombre"></div></div>
    <button class="bt pri gr" id="ya">Crear sala</button><form class="op" id="gb-un"><span>¿Ya tienes un código?</span><div><input maxlength="5" placeholder="ABCDE" aria-label="Código de sala" autocomplete="off" autocapitalize="characters" spellcheck="false"><button class="bt">Entrar</button></div></form></div></main>`,'prep');
    $('#atras').onclick=inicio;$('#ayuda').onclick=()=>reglas('garabato');$('#nom').oninput=e=>guarda('nom',e.target.value.trim());
    $('#ya').onclick=()=>{Object.assign(M,{id:'garabato',ops:{...GBCFG,...lee('gb-cfg',{})},cpus:0,nivel:1});if(!GBMODOS[M.ops.modo])M.ops.modo='adivina';if(M.ops.modo!=='todos'&&M.ops.t<0)M.ops.t=0;abreSala()};$('#gb-un').onsubmit=e=>{e.preventDefault();unirse(e.target.querySelector('input').value)}}
  const HER=(o={})=>`<div class="gb-her" id="gb-her"><div class="gb-h1">${[['l','Lápiz'],['g','Goma'],['f','Rellenar']].map(([k,n])=>`<button data-q="h" data-v="${k}" title="${n}" aria-label="${n}">${GBI[k]}</button>`).join('')}<s></s>${[['de','Deshacer'],['re','Rehacer'],['li',o.li||'Borrar todo']].map(([k,n])=>`<button data-q="${k}" title="${n}" aria-label="${n}">${GBI[k]}</button>`).join('')}</div>
    <div class="gb-gr">${GBG.map((g,i)=>`<button data-q="g" data-v="${i}" aria-label="Grosor ${i+1}"><i style="width:${[4,8,13,20,29][i]}px"></i></button>`).join('')}</div><div class="gb-co">${GBCOL.map((c,i)=>`<button data-q="c" data-v="${i}" title="${c[0]}" aria-label="${c[0]}" style="--k:${c[1]}"></button>`).join('')}</div></div>`;
  function herr(){const h=$('#gb-her');if(!h||!L)return;const mo=L.cfg.mod===undefined?'':GBMOD[L.cfg.mod].k,e=L.estado();h.querySelectorAll('button').forEach(b=>{const q=b.dataset.q,v=b.dataset.v;b.setAttribute('aria-pressed',q==='h'?v===GBL.T.h:q==='g'?+v===(mo==='gig'?4:mo==='min'?0:GBL.T.g):q==='c'?+v===(mo==='uno'?L.cfg.col:GBL.T.c)&&mo!=='sor':false);
      b.disabled=q==='de'?!e.de||mo==='sin':q==='re'?!e.re||mo==='sin':q==='li'?mo==='sin':q==='h'?v==='g'&&mo==='sin'||v==='f'&&mo==='t1':q==='g'?mo==='gig'&&v!=='4'||mo==='min'&&v!=='0':mo==='uno'?+v!==L.cfg.col:mo==='sor'});
    const x=$('#gb-ex');if(x)x.innerHTML=e.tinta!==null?`<span class="gb-tin"><i style="transform:scaleX(${e.tinta})"></i></span>`:e.quedan!==null?`${Math.max(0,e.quedan)} ${e.quedan===1?'trazo':'trazos'}`:''}
  function pizarra(){const m=$('#gb-piz');if(!m)return;if(!dibs[0])dibs[0]={i:0,o:[]};if(L&&L.cfg.dib===dibs[0]&&m.contains(L.cv))return;suelta();L=GBL.vivo(m,{yo:miId(),dib:dibs[0],envia:di,toca:true,obj:true,alCambiar:herr});herr()}
  const miId=()=>host()?RED.gente[0].n:SALA?.gente[SALA.yo]?.i||0;
  const seg=(k,vs,v,h)=>`<div class="seg">${vs.map(([x,t])=>`<button data-q="cfg" data-k="${k}" data-v="${esc(JSON.stringify(x))}" aria-pressed="${x===v}" ${h?'':'disabled'}>${t}</button>`).join('')}</div>`;
  function sala(){
    if(host()){arranca();if(!propias.length)propias=lee('gb-pal',[])}else if(!reloj)arrancaCliente();V=null;
    const h=host(),x=h?{cod:RED.cod,gente:RED.gente.map(g=>({nom:g.nom,fuera:g.fuera,i:g.n})),ops:M.ops,yo:0}:SALA,c={...GBCFG,...x.ops},g=x.gente.filter(p=>!p.fuera),pl=gbPlan(c,g.length);
    if(!$('#gb-piz')){suelta();pon(`<div class="barra"><button class="ic" id="atras" aria-label="Salir de la sala">${IC.atras}</button><h1>Garabato</h1><button class="ic" id="son" aria-label="Sonido"></button><button class="ic" id="ayuda">Reglas</button></div><main class="gbs"><section class="gbs-p"><div class="gb-lz"><div class="gb-marco" id="gb-piz"></div></div>${HER({li:'Borrar lo mío'})}</section><section class="panel gbs-c" id="gb-pan"></section></main>`,'sala');document.body.classList.add('gbsala');
      $('#atras').onclick=()=>salir();$('#ayuda').onclick=()=>reglas('garabato');sonido();pizarra()}
    if(h)enlace();const m=c.modo,adi=['adivina','caos','relampago'].includes(m);
    $('#gb-pan').innerHTML=`<div class="codi"><span>Código de la sala</span><strong>${esc(x.cod)}</strong><button class="bt" data-q="copia">Copiar enlace</button></div>
      <ul class="gb-gen">${g.map(p=>`<li style="--c:${cj(p.i)}" title="${x.gente[0]===p?'Anfitrión':''}" ${p.i===x.gente[x.yo]?.i?'data-ava class="mio" role="button" tabindex="0" aria-label="Personalizar avatar"':''}>${AVA.cara(p.av,p.nom)}${esc(p.nom)}${p.i===x.gente[x.yo]?.i?' (tú)':''}${x.gente[0]===p?`<svg viewBox="-22 -20 44 36" aria-label="Anfitrión">${CORONA}</svg>`:''}</li>`).join('')}</ul>
      <div class="gb-mod">${Object.entries(GBMODOS).map(([k,v])=>`<button data-q="cfg" data-k="modo" data-v="${esc(JSON.stringify(k))}" aria-pressed="${k===m}" ${h?'':'disabled'}>${GBI[k]}<b>${v.n}</b></button>`).join('')}</div><p class="gb-des">${GBMODOS[m].t}</p>
      <div class="op"><span>Duración</span>${seg('dur',[[0,'Rápida'],[1,'Normal'],[2,'Larga']],c.t<0?-1:c.dur,h)}</div>
      ${adi||m==='duelo'?`<div class="op"><span>Palabras</span>${seg('dif',[[0,'Fáciles'],[1,'Normales'],[2,'Difíciles'],[3,'Mezcla']],c.dif,h)}</div>`:m==='memoria'?`<div class="op"><span>Dificultad</span>${seg('dif',[[0,'Fácil'],[1,'Normal'],[2,'Difícil']],Math.min(2,c.dif),h)}</div>`:''}
      ${mas&&h?`<div class="op"><span>Tiempo para dibujar</span>${seg('t',[[0,'Auto'],...(m==='todos'?[[-1,'Libre']]:[]),...[15,20,30,45,60,90].map(n=>[n,n])],c.t,h)}</div>
        ${adi?`<div class="op"><span>Pistas</span>${seg('pis',[[true,'Sí'],[false,'No']],c.pis,h)}</div>`:''}
        ${adi||m==='duelo'?`<div class="op"><span>Palabras propias</span><button class="bt" data-q="pro">${propias.length?`${propias.length} ${c.uso==='solo'?'(solo estas)':'mezcladas'}`:'Añadir'}</button></div>`:''}
        <div class="op"><span>Juego</span><select id="cj" aria-label="Juego">${Object.entries(JUEGOS).filter(([,v])=>!v.solitario).map(([k,v])=>`<option value="${k}" ${k==='garabato'?'selected':''}>${v.nombre}</option>`).join('')}</select></div>`:''}
      <div class="gb-ini">${h?`<button class="bt pri gr" data-q="empieza" ${g.length<2?'disabled':''}>${g.length<2?'Esperando a otro jugador…':'Empezar'}</button><div class="gb-pie"><span>${pl.s?`Unos ${pl.min} ${pl.min===1?'minuto':'minutos'}`.replace('Unos 1 minuto','Un minuto'):'Sin límite de tiempo'}</span><button data-q="mas">${mas?'Menos opciones':'Más opciones'}</button></div>`:`<p class="nota"><b>El anfitrión elige el modo y empieza la partida.</b></p>`}</div>`;
    if($('#cj'))$('#cj').onchange=e=>{if(e.target.value==='garabato')return;const id=e.target.value;fuera();M.id=id;M.ops=opsDe(id);salaCambia()}}
  /* con gente en la sala, la dirección lleva el código: si el anfitrión recarga, vuelve a entrar como uno más */
  const enlace=()=>{const v=RED.gente.length>1?'?sala='+RED.cod:location.pathname;if(!location.href.endsWith(v))history.replaceState(null,'',v)};
  function arrancaCliente(){clearInterval(reloj);reloj=setInterval(late,200)}
  const sonido=()=>{const b=$('#son');b.innerHTML=mudo?IC.mudo:IC.son;b.onclick=()=>{mudo=!mudo;guarda('mudo',mudo);b.innerHTML=mudo?IC.mudo:IC.son}};
  function palabrasPropias(){dialogo('Palabras propias',`<p class="nota">Separadas por comas o en líneas distintas.</p><textarea id="gb-pp" rows="7" maxlength="6000">${esc(propias.join(', '))}</textarea><div class="seg" id="gb-us">${[['mezcla','Mezclar con las demás'],['solo','Solo estas']].map(([k,t])=>`<button data-us="${k}" aria-pressed="${cfg().uso===k}">${t}</button>`).join('')}</div>`,[['Cancelar',null],['Guardar',()=>{const v=new Set();propias=$('#gb-pp').value.split(/[,;\n]+/).map(t=>t.replace(/\s+/g,' ').trim().slice(0,30)).filter(t=>{const k=GBP.norm(t);return k.length>1&&!v.has(k)&&v.add(k)}).slice(0,300);M.ops.uso=propias.length>=3?$('#gb-us [aria-pressed=true]').dataset.us:'mezcla';guarda('gb-pal',propias);if(propias.length&&propias.length<3)avisa('Para jugar solo con las tuyas hacen falta tres o más.');salaCambia()},'pri']]);
    dlg.querySelectorAll('[data-us]').forEach(b=>b.onclick=()=>dlg.querySelectorAll('[data-us]').forEach(o=>o.setAttribute('aria-pressed',o===b)))}

  /* ================= Partida ================= */
  function llega(v){
    if(M.pant==='sala'&&!host()&&!SALA)return;const antes=V;V=v;const nueva=!antes||antes.n!==v.n||M.pant!=='gb';
    if(M.pant!=='gb'){suelta();dibs=antes?dibs:Object.fromEntries(Object.entries(dibs));chat=[];dichos='';marco()}
    if(!antes||antes.f==='final'&&v.f!=='final')chat=[];
    if(nueva){monta(v);ruido(antes,v)}else retoca(v,antes)}
  function ruido(a,v){if(v.f==='revela')suena(v.x.gan[v.yo]?S.ya:S.fin,.7);else if(v.f==='final')suena(gano(v)?'gana':S.ya);else if(v.f==='dibuja'||v.f==='traza'||v.f==='juntos')suena(S.ya,.7);else if(v.f==='elige'||v.f==='vota'||v.f==='expo'&&!v.x.j)suena(S.pal,.7)}
  function marco(){
    pon(`<div class="barra"><button class="ic" id="atras" aria-label="Salir">${IC.atras}</button><h1>Garabato</h1><p id="gb-ron"></p><strong id="gb-seg" role="timer"></strong><button class="ic gb-ver" data-q="gente" aria-label="Jugadores">${GBI.gen}</button><button class="ic" id="son" aria-label="Sonido"></button></div><div class="gb-bar"><i id="gb-bar"></i></div><main class="gbm" id="gbm"></main><div id="gb-rx" aria-hidden="true"></div>`,'gb');$('#atras').onclick=()=>salir();sonido();teclado()}
  let segA=-1;
  function tiempo(){const b=$('#gb-bar'),s=$('#gb-seg');if(!b||!V)return;const sin=V.f==='final'||V.cfg.t<0&&V.f==='juntos'||V.f==='expo'&&V.x.pau,ms=V.pau||V.fin-ahora(),q=Math.max(0,Math.min(1,ms/(V.fin-V.ini))),n=Math.max(0,Math.ceil(ms/1000)),ap=!sin&&n<=5&&['elige','dibuja','traza','escribe','vota','juntos','pregunta'].includes(V.f);
    b.style.transform=`scaleX(${sin?0:q})`;const t=sin||['cuenta','mira2','revela','resul','obra','expo'].includes(V.f)?'':n;if(s.textContent!==String(t))s.textContent=t;document.body.classList.toggle('gb-ap',ap&&!V.pau);if(ap&&n!==segA&&n>0&&!V.pau)suena(S.tic,.5);segA=n;
    const c=$('#gb-cu');if(c&&c.textContent!==String(Math.max(1,n))){c.textContent=Math.max(1,n);suena(S.tic)}}
  const lado=(ch)=>`<aside class="gb-lat"><ul class="gb-jug" id="gb-jug"></ul>${ch?'<div class="gb-chat" id="gb-chat" aria-live="polite"></div>':''}${RXB()}</aside>`,RXB=()=>`<div class="gb-rxb">${RX.map((e,i)=>`<button data-q="rx" data-v="${i}" aria-label="${RXN[i]}">${e}</button>`).join('')}</div>`;
  const LZ='<div class="gb-lz"><div class="gb-marco" id="gb-lz"></div></div>',INF='<div class="gb-inf" id="gb-inf"></div>';
  function gente(){const e=$('#gb-jug');if(!e)return;const x=V.x,pts=COMP(V.cfg.modo),l=[...V.jug].filter(j=>!j.f||j.pts||j.dt).sort((a,b)=>pts?b.pts-a.pts:0),ok=x.ac||x.ok||[];
    e.innerHTML=l.map((j,i)=>`<li style="--c:${cj(j.i)}" class="${j.i===x.d?'dib':''} ${ok.includes(j.i)?'ok':''} ${j.f?'fu':''}">${ava(j.i)}<b>${esc(j.n)}${j.i===V.yo?' (tú)':''}</b>${j.f?'<span>Desconectado</span>':j.i===x.d?GBI.l:ok.includes(j.i)?GBI.ok:''}${V.cfg.modo==='relampago'&&j.ra>1?`<em>x${[1,1,1.2,1.4,1.6,2][Math.min(5,j.ra)].toString().replace('.',',')}</em>`:''}${pts?`<strong>${j.pts}</strong>`:''}</li>`).join('');e.classList.toggle('ver',mostrarJ)}
  const huecos=m=>{let r='<span class="gb-hue"><span>';for(const c of m)r+=c===' '?'</span><span>':`<i>${c||''}</i>`;const n=m.filter(c=>c!==' ').length;return r+`</span><small>${n}</small></span>`};
  function info(){const e=$('#gb-inf');if(!e)return;const x=V.x,m=V.cfg.modo,mo=x.mod!==undefined?`<em class="gb-mo">${GBMOD[x.mod].n}</em>`:'';let t='';
    if(V.f==='dibuja')t=(x.d===V.yo?`<b>${esc(GBP.may(x.w))}</b>`:x.w?`<b class="bien">${esc(GBP.may(x.w))}</b>`:huecos(x.mas))+mo+(x.d===V.yo?'<span id="gb-ex"></span>':'');
    else if(V.f==='traza')t=!x.mi?`Dibujan ${noms(x.hacen.filter(Boolean))}`:x.w?`<b>${esc(GBP.may(x.w))}</b>`:x.pw?`<b>${esc(x.pw)}</b>`:x.mem?'<b>Dibújalo de memoria</b>':x.med?`<b>${x.k?'Continúa el dibujo':'Empieza un dibujo'}</b>`:'<b>Dibuja lo que quieras</b>';
    else if(V.f==='revela')t=`<b>${esc(GBP.may(x.w))}</b>`;else if(V.f==='juntos'||V.f==='obra')t=`<b>${esc(x.tema)}</b>`;
    e.innerHTML=t}
  function pieTraza(){const e=$('#gb-pt');if(!e)return;const x=V.x,ok=x.mi?x.mi.ok:x.ok&&x.ok.includes(V.yo),f=(x.hacen||V.jug.filter(j=>!j.f&&j.act).map(j=>j.i)).filter(p=>p&&!x.ok.includes(p)&&!(jug(p)||{}).f);
    e.innerHTML=ok||V.f==='traza'&&!x.mi?`<p class="nota">${f.length?`Falta${f.length>1?'n':''} ${f.length>4?f.length+' personas':noms(f)}`:'Listos'}</p>`:'<button class="bt pri" data-q="lis">Listo</button>'}

  function monta(v){ // cada fase tiene su pantalla
    if(M.pant!=='gb')return;suelta();const x=v.x,g=$('#gbm'),f=v.f,m=v.cfg.modo,mio=x.d===v.yo;mostrarJ=false;let cl=f,h='';
    $('#gb-ron').textContent=f==='cuenta'||f==='final'||!v.ro?GBMODOS[m].n:`${GBMODOS[m].n} · ${x.k!==undefined&&!x.med&&f!=='expo'?`Paso ${x.k+1}/${x.l}`:x.med?`Turno ${x.k+1}/${x.l}`:`Ronda ${v.ro}/${v.cfg.r}`}`;
    if(v.ds.some(i=>!dibs[i]))return g.innerHTML='<div class="gb-cen"><p class="nota">Cargando los dibujos…</p></div>';
    if(f==='cuenta')h=`<div class="gb-cen"><div class="gb-gm">${GBI[m]}</div><h2>${GBMODOS[m].n}</h2><p>${GBMODOS[m].t}</p><strong id="gb-cu"></strong></div>`;
    else if(f==='elige')h=`<div class="gb-cen">${x.mod!==undefined?`<div class="gb-rul"><b id="gb-rul"></b><p id="gb-rut"></p></div>`:''}${mio?`<h2>¿Qué dibujas?</h2><div class="gb-pal">${x.pal.map((p,i)=>`<button class="bt" data-q="pal" data-v="${i}">${esc(GBP.may(p))}</button>`).join('')}</div>`:`<h2 style="--c:${cj(x.d)}"><b class="cj">${nom(x.d)}</b> está eligiendo</h2>`}</div>${lado()}`;
    else if(f==='dibuja'){cl=mio?'pinta':'adivina';h=INF+LZ+(mio?HER():`<form class="gb-form" id="gb-form"><input id="gb-res" maxlength="40" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="send" aria-label="Tu respuesta"><button class="bt pri" aria-label="Enviar">${GBI.man}</button></form>`)+lado(true)}
    else if(f==='revela')h=INF+LZ+`<div class="gb-gan">${v.jug.filter(j=>x.gan[j.i]!==undefined).sort((a,b)=>x.gan[b.i]-x.gan[a.i]).map(j=>`<span style="--c:${cj(j.i)}"><i></i>${esc(j.n)} <b>+${x.gan[j.i]}</b></span>`).join('')||'<span>Nadie la ha acertado</span>'}</div>`+lado(true);
    else if(f==='escribe')h=x.mi?`<div class="gb-esc">${x.pd?`<div class="gb-lz"><canvas class="gb-mini" id="gb-pd"></canvas></div>`:''}<div class="gb-esf"><h2>${x.pd?'¿Qué es esto?':'Escribe una frase divertida'}</h2><textarea id="gb-txt" rows="2" maxlength="90" enterkeyhint="done" aria-label="Tu frase">${esc(x.mi.w)}</textarea><div class="fila">${x.pd?'':'<button class="bt" data-q="idea">Dame una idea</button>'}<span id="gb-pt"></span></div></div></div>`+lado():`<div class="gb-cen"><h2>La siguiente ronda es tuya</h2><span id="gb-pt"></span></div>`+lado();
    else if(f==='traza'){cl=x.mi?'pinta':'';h=x.mi?INF+LZ+`<div class="gb-hl">${x.mi.ok?'':HER()}<span id="gb-pt"></span></div>`+lado():`<div class="gb-cen"><h2>La siguiente ronda es tuya</h2><span id="gb-pt"></span></div>`+lado()}
    else if(f==='mira')h=`<div class="gb-inf"><b>Memoriza el dibujo</b></div><div class="gb-lz"><svg class="gb-mini" viewBox="0 0 1200 900">${x.svg}</svg></div>`+lado();
    else if(f==='pregunta')h='<div class="gb-cen" id="gb-pre"></div>'+lado();
    else if(f==='vota'||f==='resul'||f==='obra'||f==='juntos'||f==='expo'||f==='final')h='';
    if(f==='juntos'){cl='pinta';h=INF+LZ+`<div class="gb-hl">${HER({li:'Borrar lo mío'})}<span id="gb-pt"></span></div>`+lado()}
    if(f==='obra')h=INF+LZ+`<div class="fila">${boton('baja','Descargar','baja')}${sig('Siguiente')}</div>`+lado();
    if(f==='vota'||f==='resul')h=galeria(v)+lado();if(f==='expo')h=expo(v)+lado();if(f==='final')h=final(v);
    g.className='gbm f-'+f+' t-'+cl;g.innerHTML=h;info();gente();pieTraza();charla();
    const lz=$('#gb-lz');
    if(lz&&f==='obra'){const t0=v.ini;para.push(GBL.repite(lienzoEn(lz),dibs[x.dib],()=>(ahora()-t0)/x.an))}
    else if(lz){const d=dibs[f==='traza'?x.mi.d:x.dib],toca=f==='dibuja'&&mio||f==='traza'&&!x.mi.ok||f==='juntos'&&!x.ok.includes(v.yo);if(f==='traza'&&x.med)d.s=x.k;L=GBL.vivo(lz,{yo:v.yo,dib:d,envia:di,toca,obj:f==='juntos'||x.med,mod:f==='dibuja'?x.mod:undefined,col:x.col,alCambiar:herr,aviso:avisa});herr()}
    const pd=$('#gb-pd');if(pd)GBL.enCanvas(pd,dibs[x.pd]);
    g.querySelectorAll('canvas[data-d]').forEach(c=>{if(!c.dataset.r)GBL.enCanvas(c,dibs[+c.dataset.d],c.dataset.s===undefined?undefined:+c.dataset.s)});
    const cr=g.querySelector('canvas[data-r]');if(cr){const s=x.it.p[x.j],t0=v.ini;if(x.an&&!x.pau)para.push(GBL.repite(cr,dibs[s.d],()=>(ahora()-t0)/x.an,s.s));else GBL.enCanvas(cr,dibs[s.d],s.s)}
    if(f==='pregunta')pregunta();if(f==='elige'&&x.mod!==undefined)rueda(x.mod);
    cuadra();if(f==='expo'){const t=$('#gb-tira');if(t)t.scrollTop=1e6}
    const r=$('#gb-res'),tx=$('#gb-txt');if(r){$('#gb-form').onsubmit=e=>{e.preventDefault();const t=r.value.trim();r.value='';r.focus({preventScroll:true});if(t)haz('res',t)};bloquea();if(matchMedia('(pointer:fine)').matches)r.focus({preventScroll:true})}
    if(tx){let tt;tx.oninput=()=>{clearTimeout(tt);const n=V.n;tt=setTimeout(()=>haz('txt',tx.value,{n}),350)};tx.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();listo()}};if(x.mi.ok)tx.disabled=true;else if(matchMedia('(pointer:fine)').matches)tx.focus()}
    pausa();tiempo()}
  const lienzoEn=e=>{const c=document.createElement('canvas');e.replaceChildren(c);return c},boton=(q,t,ic,v='')=>`<button class="bt" data-q="${q}" ${v===''?'':`data-v="${v}"`}>${ic?GBI[ic]:''}${t}</button>`,jefe=()=>V.yo===V.anf,sig=t=>jefe()?`<button class="bt pri" data-q="sig">${t}</button>`:'';
  function retoca(v,a){const x=v.x;info();gente();pausa();
    if(v.f==='traza'&&x.mi&&a.x.mi&&(x.mi.ok!==a.x.mi.ok||x.mi.d!==a.x.mi.d)||v.f==='escribe'&&x.mi&&(!a.x.mi||x.mi.ok!==a.x.mi.ok)||v.f==='vota'||v.f==='expo'&&(x.pau!==a.x.pau||x.an!==a.x.an||v.fin!==a.fin&&!x.pau))monta(v);
    else if(v.f==='juntos'&&x.ok.includes(v.yo)&&!a.x.ok.includes(v.yo)&&L&&L.cierraToque)L.cierraToque();
    if(v.f==='pregunta')pregunta();bloquea();herr();pieTraza();if(v.f==='dibuja'&&x.mas&&a.x.mas&&x.mas.filter(Boolean).length>a.x.mas.filter(Boolean).length)suena(S.voto,.5)}
  function bloquea(){const r=$('#gb-res');if(!r)return;const sabe=!!V.x.w,no=!V.x.juega;r.disabled=sabe||no;r.placeholder=sabe?'¡Lo tienes!':no?'Juegas desde el siguiente turno':'Escribe tu respuesta'}
  function pausa(){let p=$('#gb-pa');if(!V.pau){if(p)p.remove();return}if(p)return;p=document.createElement('div');p.id='gb-pa';p.innerHTML=`<div class="tapa"><h2>Te has quedado a solas</h2><p>La partida sigue en cuanto vuelva alguien.</p>${jefe()?'<button class="bt pri gr" data-q="sala">Volver a la sala</button>':''}</div>`;app.append(p)}
  function rueda(m){clearInterval(ruleta);const b=$('#gb-rul'),t=$('#gb-rut'),t0=V.ini;let i=azar(12);const fin=()=>{clearInterval(ruleta);b.textContent=GBMOD[m].n;t.textContent=GBMOD[m].t;b.parentNode.classList.add('ya')};if(ahora()-t0>1700||matchMedia('(prefers-reduced-motion:reduce)').matches)return fin();ruleta=setInterval(()=>{if(!b.isConnected)return clearInterval(ruleta);if(ahora()-t0>1500)return fin();b.textContent=GBMOD[i=(i+1)%12].n;suena(S.rul,.4)},110);para.push(()=>clearInterval(ruleta))}
  function pregunta(){const e=$('#gb-pre'),x=V.x;if(!e)return;const i=x.res.length;e.innerHTML=!x.juega?'<h2>Preguntas de memoria</h2>':i>=x.q.length?`<h2>Listo</h2><p class="nota">Ahora se ve el dibujo original</p>`:`<p class="nota">${i+1} de ${x.q.length}</p><h2>${x.q[i][0]}</h2><div class="gb-pal">${x.q[i][1].map(o=>`<button class="bt" data-q="pre" data-i="${i}" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div>`}

  /* ---------- Galerías de voto y resultado ---------- */
  function galeria(v){
    const x=v.x,r=v.f==='resul',duo=x.duo,l=r?x.au:x.ord.map(d=>[d]),tit=x.svg&&!duo&&!r?'¿Cuál se parece más?':duo&&x.svg?'El original y vuestros dibujos':duo?r?x.reto?'¡Reto conseguido!':'Esta vez no ha colado':'¿Se entiende el dibujo de tu rival?':r?x.svg?'El que más se parece':GBCAT[x.cat][0]:GBCAT[x.cat][1];
    const it=[];if(x.svg)it.push(`<figure class="ori"><svg viewBox="0 0 1200 900">${x.svg}</svg><figcaption>Original</figcaption></figure>`);
    for(const [d,a] of l){const g=r&&!duo&&x.g.includes(d),mia=d===x.mio;let p='';
      if(r)p=`<i style="background:${cj(a)}"></i><span>${nom(a)}</span>${duo?x.gan[a]!==undefined?` <b>+${x.gan[a]}</b>`:'':` <b>${x.c[d]} ${x.c[d]===1?'voto':'votos'}${x.gan[a]?` · +${x.gan[a]}`:''}</b>`}`;else p=mia?'El tuyo':duo?x.puede&&x.voto===undefined?'<span class="fila"><button class="bt" data-q="vot" data-v="1">Sí</button><button class="bt" data-q="vot" data-v="0">No</button></span>':x.voto===undefined?'':x.voto?'Sí':'No':x.voto===d?'Tu voto':'';
      const vb=!r&&!duo&&x.puede&&x.voto===undefined&&!mia;it.push(`<figure class="${g?'gana':''} ${x.voto===d&&!duo?'voto':''}" ${vb?`data-q="vot" data-v="${d}" role="button" tabindex="0" aria-label="Votar este dibujo"`:''}><canvas data-d="${d}"></canvas><figcaption>${p}</figcaption></figure>`)}
    if(!it.length)return '<div class="gb-cen"><h2>Nadie ha dibujado nada</h2></div>';
    const qs=r&&duo&&x.q?`<ul class="gb-qs">${x.q.map((q,i)=>`<li><span>${q[0]} <b>${esc(q[1])}</b></span>${Object.keys(x.res).map(p=>`<i class="${x.res[p][i]===q[1]?'si':''}" style="--c:${cj(+p)}" title="${nom(+p)}">${x.res[p][i]===q[1]?GBI.ok:'×'}</i>`).join('')}</li>`).join('')}</ul>`:'';
    return `<div class="gb-inf">${x.w?`<b>${esc(GBP.may(x.w))}</b>`:''}<span>${tit}</span>${duo&&!x.svg&&r?`<em class="gb-mo">${v.ret} de ${v.ro}</em>`:''}</div><div class="gb-gal ${duo&&!r&&!x.svg?'duo':''}">${it.join('')}</div>${qs}`}
  /* Las figuras ocupan lo máximo posible sin desplazar la pantalla */
  function cuadra(){const e=$('.gb-gal');if(!e)return;const f=()=>{e.classList.remove('api');if(mide()<215&&e.querySelector('figcaption b')){e.classList.add('api');mide()}},mide=()=>{const n=e.childElementCount,W=e.clientWidth,H=e.clientHeight,p=e.querySelector('figcaption').offsetHeight+5;let w=0;for(let c=1;c<=n;c++){const r=Math.ceil(n/c);w=Math.max(w,Math.min((W-12*(c-1))/c,((H-12*(r-1))/r-p)*4/3))}w=Math.max(70,Math.floor(w)-1);e.style.setProperty('--w',w+'px');return w},ro=new ResizeObserver(f);ro.observe(e);para.push(()=>ro.disconnect());f()}
  /* ---------- Exposición ---------- */
  function expo(v){
    const x=v.x,it=x.it,u=it.p.length-1,s=it.p[u],q=s=>s.a?`<small style="--c:${cj(s.a)}"><i></i>${nom(s.a)}</small>`:'';
    const gr=s.d?`<div class="gb-lz"><div class="gb-marco"><canvas data-d="${s.d}" data-r="1"></canvas></div></div>`:`<div class="gb-fra"><p>«${esc(s.w||'…')}»</p></div>`;
    const antes=it.t==='cad'?`<ol class="gb-tira" id="gb-tira">${it.p.slice(0,-1).map(s=>`<li>${s.d?`<canvas data-d="${s.d}"></canvas>`:`<p>«${esc(s.w||'…')}»</p>`}${q(s)}</li>`).join('')}</ol>`:`<ol class="gb-tira" id="gb-tira">${it.p.slice(0,-1).map(s=>`<li><canvas data-d="${s.d}" data-s="${s.s}"></canvas>${q(s)}</li>`).join('')}</ol>`;
    return `<div class="gb-inf"><span>${it.t==='cad'?'Cadena':'Dibujo'} ${x.i+1} de ${x.tot}</span>${q(s)}</div><div class="gb-exp ${u?'':'solo'}">${u?antes:''}${gr}</div><div class="fila gb-ctl">${jefe()?`${boton('ant','','ant')}${boton('pau','',x.pau?'pla':'pau')}${x.an?boton('sal','','sal'):''}${boton('sig','','sig')}${boton('finx','Terminar')}`:''}</div>`}
  /* ---------- Final ---------- */
  const orden=v=>[...v.jug].filter(j=>j.pts||!j.f).sort((a,b)=>b.pts-a.pts),gano=v=>{const l=orden(v);return v.x.comp&&l.length&&l[0].pts&&jug(v.yo)?.pts===l[0].pts};
  function final(v){
    const x=v.x,l=orden(v),mx=l.length?l[0].pts:0,g=l.filter(j=>j.pts===mx),duo=v.cfg.modo==='duelo'&&v.ret!==undefined&&!x.comp,tit=x.comp&&mx?g.length>1?g.some(j=>j.i===v.yo)&&g.length<3?'¡Empate!':'Empate':g[0].i===v.yo?'¡Has ganado!':`Gana ${esc(g[0].n)}`:duo?`${v.ret} de ${v.ro} retos conseguidos`:'¡Qué obras de arte!';
    const pu=j=>l.filter(o=>o.pts>j.pts).length+1,exp=x.exp||[],gal=(x.gal||[]).filter(q=>dibs[q.d]),items=exp.length?exp.map((e,i)=>{const s=[...e.p].reverse().find(s=>s.d);return s?`<button data-q="verx" data-v="${i}"><canvas data-d="${s.d}"></canvas><span>${e.t==='cad'?esc(e.p[0].w||'Cadena'):'A medias'}</span></button>`:''}):gal.map((q,i)=>`<button data-q="verd" data-v="${i}"><canvas data-d="${q.d}"></canvas><span>${esc(GBP.may(q.t))}</span></button>`);
    return `<div class="gb-fin"><section class="gb-fi1"><h2>${tit}</h2>${x.comp?`<div class="gb-pod">${[1,0,2].map(i=>l[i]&&l[i].pts?`<div class="p${pu(l[i])}" style="--c:${cj(l[i].i)}">${ava(l[i].i)}<b>${esc(l[i].n)}</b><span>${l[i].pts}</span><i>${pu(l[i])}</i></div>`:'').join('')}</div>${l.length>3?`<ol class="gb-cla">${l.slice(3).map(j=>`<li style="--c:${cj(j.i)}"><em>${pu(j)}</em>${ava(j.i)}<b>${esc(j.n)}</b><strong>${j.pts}</strong></li>`).join('')}</ol>`:''}`:''}
      ${x.prem.length?`<ul class="gb-pre">${x.prem.map(p=>`<li><b>${p.n}</b><span>${p.p.map(q=>`<em style="color:${cj(q)}">${nom(q)}</em>`).join(' y ')}</span><small>${esc(p.t)}</small></li>`).join('')}</ul>`:''}</section>
      ${items.length?`<section class="gb-fi2"><div class="gb-obr" style="--n:${items.length<2?1:items.length<5?2:3}">${items.join('')}</div></section>`:''}
      <div class="fila gb-fib">${jefe()?`<button class="bt pri" data-q="rev">Revancha</button><button class="bt" data-q="sala">Cambiar modo</button>`:'<p class="nota">El anfitrión puede empezar otra.</p>'}<button class="bt" data-q="menu">Salir</button></div></div>`}

  /* ---------- Descargas ---------- */
  const F=t=>`${t} "Segoe UI Variable Text","Segoe UI",system-ui,sans-serif`;
  function lineas(g,t,w){const r=[];let l='';for(const p of t.split(' ')){const q=l?l+' '+p:p;if(g.measureText(q).width>w&&l){r.push(l);l=p}else l=q}r.push(l);return r}
  /* pasos: [{w, a}|{d, a, s}] → una tira vertical */
  function tira(pasos,tit){
    const W=1000,m=50,c=GBL.nuevo(10,10),g0=c.getContext('2d'),B=[];let y=150;const nm=a=>(jug(a)||{n:''}).n;
    if(tit){g0.font=F('700 44px');const l=lineas(g0,tit,W-2*m);B.push({y,l,h:l.length*54+20,q:'t'});y+=l.length*54+20}
    for(const p of pasos){if(p.d){B.push({y,p,q:'d'});y+=675+84}else{g0.font=F('700 38px');const l=lineas(g0,`«${p.w||'…'}»`,W-2*m-80);B.push({y,p,l,q:'f',h:l.length*50+(p.a?88:50)});y+=l.length*50+(p.a?88:50)+30}}
    c.width=W;c.height=y+70;const g=c.getContext('2d'),dg=g.createLinearGradient(0,0,W,0);dg.addColorStop(0,'#00f0ff');dg.addColorStop(1,'#ff00e6');const f=g.createLinearGradient(0,0,0,c.height);f.addColorStop(0,'#0d2733');f.addColorStop(.35,'#0f0a18');f.addColorStop(1,'#2b0a2c');g.fillStyle=f;g.fillRect(0,0,W,c.height);
    g.fillStyle=dg;g.font=F('800 66px');g.textBaseline='alphabetic';g.fillText('Garabato',m,100);const rr=(x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r)};
    const quien=(a,x,y)=>{if(!a)return;const l=Array.isArray(a)?a:[a];g.font=F('600 28px');for(const p of l){g.fillStyle=cj(p);g.beginPath();g.arc(x+9,y-9,9,0,7);g.fill();g.fillStyle='#eef0ff';g.fillText(nm(p),x+28,y);x+=56+g.measureText(nm(p)).width;if(x>W-140)break}};
    for(const b of B){if(b.q==='t'){g.fillStyle='#fff';g.font=F('700 44px');b.l.forEach((t,i)=>g.fillText(t,m,b.y+34+i*54))}
      else if(b.q==='f'){rr(m,b.y,W-2*m,b.h,28);g.fillStyle='#1b1a2a';g.fill();g.strokeStyle=dg;g.lineWidth=3;g.stroke();g.fillStyle='#fff';g.font=F('700 38px');b.l.forEach((t,i)=>g.fillText(t,m+40,b.y+58+i*50));quien(b.p.a,m+40,b.y+b.h-24)}
      else{g.save();rr(m,b.y,W-2*m,675,28);g.clip();g.imageSmoothingQuality='high';g.drawImage(GBL.imagen(dibs[b.p.d],b.p.s),m,b.y,W-2*m,675);g.restore();quien(b.p.a,m,b.y+675+44)}}
    g.fillStyle='#a4aace';g.font=F('600 26px');g.textAlign='right';g.fillText('SaintMiniGames',W-m,c.height-34);return c}
  function descarga(c,n){c.toBlob(b=>{if(!b)return avisa('No se ha podido crear la imagen.');const a=document.createElement('a'),u=URL.createObjectURL(b);a.href=u;a.download=`garabato-${GBP.norm(n).replace(/ /g,'-').slice(0,40)||'dibujo'}.png`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),20000)},'image/png')}
  function ver(e,g){ // una obra en grande, desde el final
    const pasos=e?e.t==='cad'?e.p:e.p:[{d:g.d,a:g.a}],tit=e?e.t==='cad'?'':'A medias':GBP.may(g.t),c=tira(pasos,tit),ul=[...pasos].reverse().find(p=>p.d);dialogo(tit||'Cadena',`<div class="gb-verx"></div>`,[['Cerrar',null],['Descargar',()=>descarga(c,tit||pasos[0].w||'cadena'),'pri']]);dlg.querySelector('.gb-verx').append(c);c.setAttribute('role','img')}

  /* ---------- Chat y reacciones ---------- */
  function dicho(m){
    if(!V)return;if(m.q==='lento')return avisa('Más despacio');if(m.q==='bien'){suena(S.bien)}else if(m.q==='casi')suena(S.casi);else if(m.q==='ac')suena(S.ac,.6);
    chat.push({...m,n:m.p?(jug(m.p)||{}).n:''});if(chat.length>60)chat.shift();charla()}
  function charla(){const e=$('#gb-chat');if(!e)return;e.innerHTML=chat.slice(-30).map(m=>m.q==='bien'?`<p class="bien">¡Has acertado! +${m.pts}</p>`:m.q==='casi'?`<p class="casi"><b>¡Casi!</b> ${esc(m.t)}</p>`:m.q==='ac'?`<p class="bien"><b>${esc(m.n)}</b> ha acertado</p>`:`<p><b style="color:${cj(m.p)}">${esc(m.n)}</b> ${esc(m.t)}</p>`).join('');e.scrollTop=1e6}
  function flota(m){const c=$('#gb-rx');if(!c||c.childElementCount>24)return;const e=document.createElement('span'),b=$('.gb-rxb');const r=b&&b.offsetParent?b.getBoundingClientRect():{left:innerWidth/2-60,width:120,top:innerHeight-60};e.innerHTML=`${RX[m.e]}<small>${nom(m.p)}</small>`;e.style.left=r.left+r.width*(.12+Math.random()*.7)+'px';e.style.top=r.top-6+'px';c.append(e);setTimeout(()=>e.remove(),1900)}
  /* En el móvil, al salir el teclado la partida se queda en la parte visible */
  function teclado(){const vv=window.visualViewport;if(!vv)return;const f=()=>{if(M.pant!=='gb'){vv.removeEventListener('resize',f);vv.removeEventListener('scroll',f);document.body.style.removeProperty('--vv');document.body.classList.remove('gb-tec');return}
      const a=document.activeElement,t=a&&a.matches('input,textarea')&&vv.height<innerHeight*.99&&matchMedia('(pointer:coarse)').matches||vv.height<430&&innerHeight>560||vv.height<520&&innerHeight>=innerWidth;document.body.style.setProperty('--vv',vv.height+'px');document.body.style.setProperty('--vt',vv.offsetTop+'px');document.body.classList.toggle('gb-tec',!!t)};vv.addEventListener('resize',f);vv.addEventListener('scroll',f);f()}

  /* ---------- Botones ---------- */
  function listo(){if(!V)return;const t=$('#gb-txt');if(V.f==='escribe'){if(!t.value.trim())return avisa('Escribe algo o pide una idea.');haz('lis',t.value,{n:V.n})}else{if(L&&L.cierraToque)L.cierraToque();haz('lis',0,{n:V.n})}}
  const Q={h:v=>{GBL.T.h=v;herr()},g:v=>{GBL.T.g=+v;if(GBL.T.h==='f')GBL.T.h='l';herr()},c:v=>{GBL.T.c=+v;if(GBL.T.h==='g')GBL.T.h='l';herr()},de:()=>L&&L.deshaz(),re:()=>L&&L.rehace(),li:()=>L&&L.limpia(),
    copia:async()=>{const u=location.href.split(/[?#]/)[0]+'?sala='+(host()?RED.cod:SALA.cod);try{await navigator.clipboard.writeText(u);avisa('Enlace copiado')}catch(e){dialogo('Enlace de la sala',`<p class="url">${esc(u)}</p>`,[['Cerrar',null,'pri']])}},
    cfg:(v,b)=>{if(!host())return;const k=b.dataset.k;M.ops={...GBCFG,...M.ops,[k]:JSON.parse(v)};if(k==='modo'&&M.ops.t)M.ops.t=0;if(k==='dur'&&M.ops.t<0)M.ops.t=0;guarda('gb-cfg',M.ops);salaCambia()},mas:()=>{mas=!mas;sala()},pro:palabrasPropias,
    empieza:()=>{if(!host())return;arranca();if(MOT.empieza(cfg(),propias))salaCambia()},rev:()=>{if(!host())return;MOT.para();RED.gente=RED.gente.filter(g=>!g.fuera);if(!MOT.empieza(cfg(),propias)){avisa('Falta gente para otra partida.');Q.sala()}else salaCambia()},
    sala:()=>{if(!host())return;MOT.para();V=null;RED.gente=RED.gente.filter(g=>!g.fuera);MOT.R.piz.o=[];dibs={};salaCambia();env.gente().forEach(p=>env.manda(p,{k:'dib',d:{i:0,o:[]}}))},menu:()=>salir(),
    pal:v=>haz('pal',+v),lis:listo,idea:()=>{const t=$('#gb-txt');t.value=GBP.frase();t.oninput()},vot:v=>{suena(S.voto);haz('vot',+v)},pre:(v,b)=>haz('pre',v,{i:+b.dataset.i}),rx:v=>di({k:'r',e:+v}),sig:()=>haz('sig'),ant:()=>haz('ant'),pau:()=>haz('pau'),sal:()=>haz('sal'),finx:()=>haz('fin'),
    gente:()=>{mostrarJ=!mostrarJ;gente()},baja:()=>descarga(tira([{d:V.x.dib,a:[...new Set(dibs[V.x.dib].o.filter(o=>!o.x).map(o=>o.a))]}],V.x.tema),V.x.tema),verx:v=>ver(V.x.exp[+v]),verd:v=>ver(null,V.x.gal.filter(q=>dibs[q.d])[+v])};
  document.getElementById('app').addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(!b||b.disabled||M.id!=='garabato'||!['gb','sala'].includes(M.pant))return;const f=Q[b.dataset.q];if(f)f(b.dataset.v,b)});
  addEventListener('keydown',e=>{if(M.id!=='garabato'||!['gb','sala'].includes(M.pant)||dlg.open)return;const t=e.target.matches&&e.target.matches('input,textarea,select');
    if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('figure[data-q]')){e.preventDefault();e.target.click();return}
    if(t)return;const k=e.key.toLowerCase();if(e.ctrlKey||e.metaKey){if(k==='z'){e.preventDefault();e.shiftKey?Q.re():Q.de()}else if(k==='y'){e.preventDefault();Q.re()}return}
    if(e.altKey||!L)return;if(L.cfg.toca){const h={b:'l',e:'g',f:'f'}[k],b=h&&$(`#gb-her [data-q=h][data-v=${h}]`);if(b&&!b.disabled)Q.h(h)}else if(k.length===1){const r=$('#gb-res');if(r&&!r.disabled)r.focus()}});

  /* ================= Enganches con red.js ================= */
  function relevo(m,cod,nombre,falla){ // el anfitrión ya no está: sigue otra persona de la sala
    const l=(SALA?SALA.gente:[]).slice(1).filter(g=>!g.fuera),yo=miId(),r=Math.max(0,l.findIndex(g=>g.i===yo));if(L&&L.cierraToque&&V)L.cierraToque();
    if(m&&m.a===yo&&legado){avisa('Ahora eres el anfitrión');return setTimeout(()=>asciende(cod,nombre,falla),500)}
    avisa(m?'Cambiando de anfitrión…':'Conexión perdida. Reconectando…');RED.hereda={ms:(m?m.a?16000:3000:11000)+r*14000};setTimeout(()=>{if(RED.rol==='cliente')entraSala(cod,nombre,falla)},m&&m.a?1500:600)}
  function asciende(cod,nombre,falla){
    const yo=miId(),s=SALA,v=V,c=legado,d=dibs;RED.hereda=null;const gente=s.gente.filter(g=>g.i!==yo).map((g,k)=>({id:'?'+k,nom:g.nom,av:g.av,n:g.i,h:g.h,fuera:true}));
    fuera();M.modo='host';M.id='garabato';M.s=null;M.ops=s.ops;MOT=GBMOTOR(env);
    const pone=()=>{if(c)MOT.pon(c,yo);else{if(d[0])MOT.R.piz.o=d[0].o.map(o=>({i:o.i,a:o.a,c:o.c,g:o.g,p:o.p,r:o.r,x:o.x}));if(v&&s.jugando){if(v.f==='final')MOT.R.G=null;else MOT.retoma(v,yo)}}};
    creaSala(nombre,()=>{setTimeout(()=>{if(host()&&!MOT.R.G)RED.gente=RED.gente.filter(g=>!g.fuera),salaCambia()},45000);avisa('Ahora eres el anfitrión')},falla,{cod,gente:[{id:'host',nom:(s.gente.find(g=>g.i===yo)||{}).nom||nombre,n:yo},...gente]});
    pone();arranca();if(MOT.R.G){V=v;env.manda(yo,{k:'dib',d:GBC.dib(MOT.R.piz)});MOT.tic()}else{V=null;salaCambia()}}
  function cede(){ // el anfitrión se va: se lo pasa todo a la siguiente persona
    const g=RED.gente.find(g=>g.id!=='host'&&!g.fuera&&RED.con[g.id]);if(!g)return false;
    envia(RED.con[g.id],{k:'leg',c:MOT?MOT.copia():{}});for(const c of Object.values(RED.con))manda(c,{t:'muda',a:g.n});return true}
  const red={
    max:GBMAX,activa:()=>!!(MOT&&MOT.R.G),pinta:sala,relevo,asciende,cede,
    entra(g,v){arranca();enlace();MOT.entra(g.n,g.nom);suena(S.entra,.6)},pierde(g){if(MOT&&MOT.R.G){g.fuera=true;MOT.pierde(g.n);return true}return false},
    dato(g,m){const x=arma(m,g.n);if(x&&MOT)MOT.recibe(g.n,x)},deHost(m){const x=arma(m,0);if(x)recibe(x)},
    salir(fin){if(host()&&RED.gente.some(g=>g.id!=='host'&&!g.fuera)){dialogo('¿Salir de la sala?','<p>Otra persona pasará a ser el anfitrión y podrán seguir jugando.</p>',[['Seguir aquí',null],['Salir',()=>{if(cede()){const c=RED.con;RED.con={};setTimeout(()=>{RED.con={}},0);const p=RED.peer,rel=RED.rel;RED.peer=RED.rel=null;setTimeout(()=>{if(p)try{p.destroy()}catch(e){}if(rel)rel.cierra()},900)}fuera();fin()},'pri']]);return true}
      if(!host()&&V&&V.f!=='final'){dialogo('¿Salir de la partida?','<p>Los demás seguirán jugando.</p>',[['Seguir jugando',null],['Salir',()=>{fin();fuera()},'pri']]);return true}setTimeout(fuera,0);return false}};
  return {red,elige:elige_,_:{get V(){return V},get L(){return L},get MOT(){return MOT},dibs:()=>dibs,desf:()=>desf,tira}}
})();
JUEGOS.garabato.red=GB.red;JUEGOS.garabato.elige=GB.elige;
