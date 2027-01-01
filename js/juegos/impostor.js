/* El impostor: todos reciben la misma palabra menos el impostor. La palabra y quién es solo lo sabe quien lleva la partida. */
{
/* Palabras con pistas, para que la CPU también pueda jugar: «palabra:pista,pista…» */
const BANCO={
Animales:`león:melena,selva,rugido,rey,garras,sabana,felino,manada,cazador,circo
pingüino:hielo,frac,nadar,polo,frío,pescado,huevo,andares,colonia,blanco
elefante:trompa,colmillos,memoria,gris,orejas,enorme,áfrica,marfil,pesado,cacahuetes
perro:ladrar,hueso,paseo,correa,amigo,cachorro,olfato,rabo,fiel,pelota
gato:bigotes,ratón,siesta,arañar,tejado,ronroneo,siete,ovillo,independiente,leche
tiburón:aleta,dientes,mar,película,miedo,sangre,surfista,branquias,depredador,acuario
vaca:leche,granja,pasto,cuernos,manchas,filete,cencerro,rumiar,establo,ternero
abeja:miel,panal,aguijón,flores,zumbido,reina,rayas,polen,enjambre,verano
serpiente:veneno,escamas,desierto,muda,larga,cascabel,silencio,manzana,enrollada,colmillo
canguro:bolsillo,saltos,australia,boxeo,cola,cría,patas,lejos,marsupial,rápido
mono:plátano,selva,liana,travieso,zoo,peludo,imitar,árbol,chillido,listo
caballo:montar,herradura,crin,galope,establo,carrera,jinete,relincho,silla,vaquero
tortuga:caparazón,lenta,longeva,playa,huevos,paciencia,verde,liebre,acuario,lechuga
murciélago:noche,cueva,alas,vampiro,radar,ciego,colgado,héroe,mosquitos,oscuro`,
Comida:`pizza:queso,horno,italia,porción,redonda,masa,caja,reparto,tomate,viernes
paella:arroz,domingo,valencia,azafrán,marisco,fuego,familia,playa,sartén,limón
tortilla:huevo,patata,cebolla,bar,vuelta,pincho,sartén,cuajada,cena,discusión
chocolate:cacao,dulce,taza,tableta,negro,churros,capricho,derretido,leche,bombón
helado:cucurucho,frío,verano,bola,vainilla,derretir,playa,tarrina,postre,camión
hamburguesa:pan,carne,patatas,kétchup,rápida,lechuga,queso,parrilla,americana,doble
huevo:gallina,cáscara,yema,frito,clara,pascua,docena,frágil,desayuno,tortilla
queso:ratón,leche,agujeros,curado,vino,oveja,rallado,olor,bocadillo,tabla
pan:horno,miga,barra,harina,corteza,tostada,desayuno,panadero,levadura,bocadillo
sushi:japón,pescado,palillos,arroz,crudo,alga,soja,rollo,bandeja,salmón
churros:chocolate,feria,azúcar,aceite,desayuno,madrugada,lazo,fritos,porra,papel
sandía:verano,pepitas,roja,agua,corteza,grande,rodaja,fresca,verde,piscina
plátano:mono,amarillo,canarias,resbalar,peladura,potasio,curvo,racimo,batido,manchas
limón:ácido,amarillo,zumo,mueca,árbol,pescado,refresco,rodaja,vitamina,ambientador
café:taza,despertar,negro,grano,leche,mañana,amargo,espuma,terraza,nervios
miel:abeja,dulce,pegajosa,oso,tarro,dorada,garganta,cuchara,panal,tostada
palomitas:cine,maíz,sal,cubo,explotar,microondas,película,mantequilla,crujir,sofá`,
Casa:`sofá:salón,sentarse,cojín,siesta,manta,blando,película,visitas,mando,tresillo
cama:dormir,sábanas,almohada,colchón,noche,sueño,manta,pereza,lunes,hacer
nevera:frío,cocina,imán,yogures,luz,sobras,hielo,puerta,abrir,congelador
espejo:reflejo,baño,romper,vampiro,peinarse,suerte,cristal,bruja,mirarse,pared
ducha:agua,jabón,cantar,toalla,vapor,mampara,mañana,champú,grifo,resbalón
lavadora:ropa,girar,jabón,calcetín,centrifugar,ruido,tambor,tender,espuma,programa
escalera:subir,peldaño,barandilla,gato,altura,caerse,edificio,pintor,mudanza,cansancio
llave:puerta,cerradura,perder,bolsillo,abrir,metal,copia,maestra,secreto,felpudo
ventana:cristal,cortina,aire,vistas,persiana,abrir,luz,vecino,marco,corriente
televisión:mando,serie,canal,salón,anuncios,pantalla,noticias,antena,apagar,concurso
escoba:barrer,bruja,volar,suelo,polvo,palo,recogedor,limpieza,pelos,esquina
reloj:hora,agujas,muñeca,tictac,tarde,pila,despertador,arena,cuco,regalo`,
Lugares:`playa:arena,olas,sombrilla,sol,toalla,bañador,verano,conchas,crema,castillo
hospital:médico,camilla,enfermera,urgencias,pasillo,bata,visita,operación,silencio,flores
cine:palomitas,pantalla,butaca,oscuro,entrada,estreno,silencio,película,terror,fila
aeropuerto:avión,maleta,retraso,pasaporte,puerta,viaje,despedida,control,pista,mostrador
colegio:recreo,profesor,pizarra,mochila,deberes,patio,uniforme,examen,campana,niños
biblioteca:silencio,libros,estantes,estudiar,carné,susurro,préstamo,mesa,polvo,exámenes
supermercado:carrito,cola,ofertas,bolsa,cajera,lista,pasillo,congelados,moneda,sábado
gimnasio:pesas,sudor,espejo,enero,músculos,cuota,cinta,toalla,agujetas,vestuario
cárcel:rejas,preso,fuga,guardia,rayas,condena,celda,patio,esposas,túnel
zoológico:jaula,animales,jirafa,excursión,entrada,niños,monos,cuidador,mapa,cacahuetes
castillo:rey,foso,torre,medieval,princesa,puente,piedra,fantasma,muralla,dragón
desierto:arena,camello,calor,oasis,dunas,sed,cactus,espejismo,noche,caravana
piscina:cloro,bañarse,trampolín,socorrista,azul,flotador,chapuzón,gorro,verano,césped
iglesia:campana,boda,cura,velas,domingo,rezar,vidriera,bancos,órgano,silencio
feria:noria,algodón,tómbola,luces,churros,coches,peluche,música,mareo,fichas`,
Oficios:`bombero:fuego,manguera,sirena,rojo,casco,escalera,rescate,gato,valiente,humo
policía:uniforme,sirena,multa,placa,ladrón,esposas,patrulla,porra,comisaría,azul
dentista:muela,anestesia,miedo,sillón,caries,torno,blanco,babero,empaste,cepillo
peluquero:tijeras,secador,flequillo,espejo,tinte,cotilleo,champú,peine,mechas,revista
astronauta:cohete,luna,traje,gravedad,estrellas,casco,flotar,planeta,cuenta,valiente
cocinero:gorro,fogones,receta,cuchillo,delantal,sal,restaurante,salsa,estrella,plato
camarero:bandeja,propina,bar,mesa,cuenta,café,terraza,pajarita,comanda,prisa
pirata:parche,barco,loro,tesoro,garfio,ron,mapa,calavera,isla,abordaje
payaso:nariz,circo,risa,zapatones,globos,peluca,maquillaje,niños,tarta,miedo
mago:chistera,conejo,varita,cartas,truco,capa,paloma,ilusión,desaparecer,aplauso
fontanero:tubería,grifo,fuga,llave,agua,atasco,bigote,factura,urgencia,mono
futbolista:gol,balón,botas,césped,fichaje,penalti,camiseta,árbitro,millones,entrenar`,
Objetos:`paraguas:lluvia,abrir,mojarse,olvidar,varillas,viento,bastón,invierno,nube,puerta
guitarra:cuerdas,flamenco,concierto,acordes,púa,madera,hoguera,canción,eléctrica,funda
balón:fútbol,patada,redondo,portería,inflar,recreo,rodar,equipo,bote,cuero
bicicleta:pedales,ruedas,casco,cadena,carril,equilibrio,montaña,timbre,sillín,verano
avión:alas,volar,piloto,maleta,nubes,turbulencias,ventanilla,azafata,altura,billete
tren:vías,estación,vagón,andén,billete,revisor,túnel,ventanilla,rápido,silbato
móvil:batería,llamada,pantalla,cargador,mensajes,bolsillo,fotos,cobertura,tono,enganche
ordenador:teclado,ratón,pantalla,trabajo,virus,archivo,contraseña,internet,oficina,cable
gafas:ver,cristales,sol,nariz,patillas,óptica,miope,playa,leer,empañar
vela:cera,llama,cumpleaños,mecha,apagón,soplar,iglesia,romántica,derretir,aroma
maleta:viaje,ruedas,ropa,cremallera,aeropuerto,peso,candado,hotel,perder,vacaciones
anillo:dedo,boda,oro,diamante,compromiso,joyero,señor,regalo,redondo,pedida
globo:aire,fiesta,explotar,volar,helio,niños,cumpleaños,inflar,cuerda,color
cámara:foto,flash,sonrisa,objetivo,turista,recuerdo,disparar,trípode,boda,carrete
martillo:clavo,golpe,carpintero,dedo,madera,colgar,pesado,juez,herramienta,dios
dado:seis,suerte,tirar,puntos,mesa,parchís,cubo,azar,casino,turno
tijeras:cortar,papel,peluquero,filo,dedos,costura,piedra,puntas,zurdo,punta`,
Fiestas:`navidad:árbol,regalos,turrón,diciembre,villancico,nieve,familia,luces,cena,belén
cumpleaños:tarta,velas,regalos,edad,globos,invitados,deseo,soplar,canción,sorpresa
boda:novia,anillo,tarta,baile,invitados,vestido,ramo,arroz,corbata,sí
carnaval:disfraz,máscara,desfile,febrero,confeti,comparsa,música,plumas,carroza,brasil
halloween:calabaza,disfraz,caramelos,bruja,octubre,miedo,fantasma,truco,telaraña,noche`,
Naturaleza:`luna:noche,llena,cráter,astronauta,lobo,marea,queso,menguante,satélite,poeta
sol:calor,amarillo,verano,quemar,gafas,estrella,amanecer,crema,sombra,planta
volcán:lava,erupción,ceniza,montaña,canarias,cráter,fuego,dormido,humo,isla
nieve:blanco,frío,esquí,muñeco,invierno,montaña,copos,bola,trineo,guantes
lluvia:paraguas,nube,charco,mojar,otoño,botas,ventana,gotas,tormenta,gris
arcoíris:colores,lluvia,siete,sol,cielo,arco,tesoro,duende,puente,unicornio
árbol:hojas,tronco,raíces,sombra,bosque,ramas,nido,fruta,madera,verde
cactus:pinchos,desierto,agua,verde,maceta,méxico,sequía,doler,sombrero,oficina
rosa:espinas,flor,roja,amor,pétalos,ramo,perfume,jardín,enamorados,libro
mar:olas,azul,sal,barco,peces,playa,profundo,sirena,marea,horizonte`,
Fantasía:`vampiro:sangre,colmillos,noche,ajo,capa,ataúd,murciélago,castillo,espejo,conde
dragón:fuego,alas,escamas,princesa,caballero,cueva,tesoro,leyenda,enorme,huevo
fantasma:sábana,susto,cadenas,casa,invisible,noche,castillo,atravesar,aparecer,blanco
bruja:escoba,caldero,verruga,hechizo,gato,sombrero,manzana,poción,risa,cuento
sirena:cola,mar,canto,pelo,marinero,concha,escamas,roca,princesa,voz
robot:metal,futuro,pilas,máquina,tuercas,programar,voz,antena,brazo,inteligencia
zombi:cerebro,lento,muerto,mordisco,tumba,manos,contagio,noche,hambre,apocalipsis
extraterrestre:platillo,verde,planeta,antena,teléfono,espacio,ojos,abducir,nave,lejos`};
const DATOS={},GENERAL={Animales:'vivo,patas,naturaleza,salvaje,documental',Comida:'comer,rico,mesa,hambre,sabor',Casa:'hogar,mueble,diario,útil,familia',Lugares:'sitio,ir,gente,visitar,edificio',Oficios:'trabajo,sueldo,persona,horario,uniforme',Objetos:'útil,comprar,cosa,tienda,mano',Fiestas:'celebrar,alegría,gente,fecha,foto',Naturaleza:'aire,paisaje,exterior,grande,bonito',Fantasía:'cuento,película,imaginar,miedo,personaje'};
for(const c in BANCO){GENERAL[c]=GENERAL[c].split(',');for(const l of BANCO[c].split('\n')){const [w,p]=l.trim().split(':');DATOS[w]={c,p:p.split(',')}}}
const VAGAS='clásico,curioso,típico,bonito,conocido,común,especial,antiguo,popular,divertido,normal,importante,grande,interesante,famoso,habitual,sencillo,diferente,internacional,infancia,recuerdo,viaje,color,verano,regalo,foto,tiempo,pueblo,calle,amigos,fin,ruido'.split(',');
/* Sin CPU en la partida valen muchas más palabras: las del ahorcado que se pueden describir */
const LARGAS=['Animales','Comida','Frutas y verduras','Bebidas','Países','Oficios','Casa','Ropa y complementos','El cuerpo','Deportes y juegos','Naturaleza','Música','Transporte','Colegio y oficina','Lugares','Cuentos y fantasía','Herramientas y objetos'];
const MEMO=new Map(),nor=t=>{let r=MEMO.get(t);if(r===undefined){if(MEMO.size>9000)MEMO.clear();MEMO.set(t,r=simple(t))}return r};
const simple=t=>String(t??'').toLowerCase().replace(/ñ/g,'\u0001').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\u0001/g,'ñ').replace(/[^a-zñ0-9]/g,'');
const igual=(a,b)=>{a=nor(a);b=nor(b);if(!a||!b)return false;if(a===b)return true;const [c,l]=a.length<b.length?[a,b]:[b,a];return c.length>3&&l.length-c.length<3&&l.startsWith(c.slice(0,c.length>4?-1:undefined))};
const MAXL=18,VOZ='\u0001'; // VOZ: la ha dicho en voz alta
const vivos=s=>rango(s.n).filter(p=>s.viv[p]);
const impVivos=s=>s.imp.filter(p=>s.viv[p]).length;
const sigue=(s,p)=>{do p=(p+1)%s.n;while(!s.viv[p]);return p};
const dichas=s=>s.pi.flat().filter(x=>x!==VOZ);
const avata=(u,i)=>u.ava?u.ava[i]:'';
function vuelta(s,v){s.fase='pista';s.q=vivos(s).length*v;s.vo=Array(s.n).fill(-1)}
function gana(s,imp,msg){s.fase='fin';s.msg=msg;s.over={g:rango(s.n).filter(p=>s.imp.includes(p)===imp)}}
/* tras echar a alguien (o fallar al adivinar): ¿acaba o se sigue? */
function mira(s,msg){
  const i=impVivos(s),v=vivos(s).length;
  if(!i)return gana(s,false,`${msg} La palabra era ${s.pal}.`);
  if(i>=v-i)return gana(s,true,`${msg} La palabra era ${s.pal}.`);
  s.msg=msg;s.emp=0;vuelta(s,1)}
/* palabra del banco que mejor encaja con lo que se ha dicho */
const deduce=(s,p)=>{const d=s.pi.flatMap((l,q)=>q===p?[]:l).filter(x=>x!==VOZ);return Object.keys(DATOS).filter(w=>!s.cat||DATOS[w].c===s.cat).map(w=>[w,d.filter(x=>DATOS[w].p.some(y=>igual(x,y))).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1])};
const nueva=(s,l)=>{const d=dichas(s);return l.filter(x=>!d.some(y=>igual(x,y)))};
function sospecha(s,q){const D=DATOS[s.pal],l=s.pi[q];if(!D||!l.length)return .5;
  return suma(l.map(x=>x===VOZ?.5:D.p.some(y=>igual(x,y))?.1:GENERAL[D.c].some(y=>igual(x,y))?.4:VAGAS.some(y=>igual(x,y))?.6:Object.values(DATOS).some(o=>o.p.some(y=>igual(x,y)))?.72:.45))/l.length}
/* Sombrero, antifaz y cuello del abrigo; también sale en la portada */
const espia=(c,mal=1)=>`<path d="M-30 46C-30 22-16 16 0 16S30 22 30 46z" fill="url(#${tinte(c)})"/><path d="M-11 17L0 34 11 17" fill="none" stroke="#0b0a12" stroke-width="3" stroke-linejoin="round" opacity=".6"/><ellipse cy="0" rx="16" ry="19" fill="url(#${tinte(c)}h)" stroke="#fff" stroke-opacity=".35" stroke-width="1"/>${mal?`<path d="M-17-5Q0-11 17-5 18 6 8 7 2 7 0 2-2 7-8 7-18 6-17-5z" fill="#0b0a12"/><ellipse cx="-8" cy="0" rx="4" ry="2.600" fill="#fff"/><ellipse cx="8" cy="0" rx="4" ry="2.600" fill="#fff"/><path d="M-29-10Q0-20 29-10 20-3 0-4-20-3-29-10z" fill="#0b0a12"/><path d="M-16-12C-15-30-9-31 0-27 9-31 15-30 16-12 6-16-6-16-16-12z" fill="url(#${tinte(c)})" stroke="#0b0a12" stroke-width="1.500"/><path d="M-16-14Q0-19 16-14" fill="none" stroke="#fff" stroke-width="2.400" opacity=".85"/>`:`<circle cx="-6.500" cy="-2" r="2.300" fill="#fff"/><circle cx="6.500" cy="-2" r="2.300" fill="#fff"/><path d="M-6 8Q0 12 6 8" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M-17-4C-19-26 19-26 17-4 10-12-10-12-17-4z" fill="url(#${tinte(c)})"/>`}`;
let oido='';
JUEGOS.impostor={nombre:'El impostor',min:3,max:12,cab:'Jugadores',
  colores:n=>rango(n).map(i=>COLORES[i]||`hsl(${(i*47+20)%360} 85% ${i%2?72:62}%)`),
  orden:s=>rango(s.n),
  ops:[{k:'pis',t:'El impostor sabe',v:[[0,'Nada'],[1,'La categoría']],d:0},{k:'vue',t:'Palabras antes de votar',v:[[1,'Una'],[2,'Dos'],[3,'Tres']],d:2},{k:'ni',t:'Impostores',v:[[1,'Uno'],[2,'Dos, desde 6 jugadores']],d:1},{k:'sig',t:'Si echáis a un inocente',v:[[0,'Gana el impostor'],[1,'Se sigue jugando']],d:0},{k:'adi',t:'Impostor descubierto',v:[[1,'Puede adivinar la palabra'],[0,'Pierde']],d:1}],
  reglas:['Todos reciben en secreto la misma palabra, menos el impostor, que solo sabe que lo es.','Por turnos, cada uno dice una palabra relacionada. Si es muy clara, ayudas al impostor; si es muy rara, sospecharán de ti.','No se puede decir la palabra secreta ni repetir una ya dicha.','Después todos votan en secreto a quién echar. Se va quien tenga más votos.','Si hay empate, se da otra vuelta y se vota de nuevo. Con un segundo empate gana el impostor.','<b>Gana el grupo</b> si echa al impostor. Antes de irse, el impostor puede intentar adivinar la palabra: si acierta, gana.','<b>Gana el impostor</b> si echan a un inocente. Si elegís seguir jugando, gana cuando queden tantos impostores como inocentes.'],
  crea(n,o,ini){const cpu=typeof M!=='object'||!M.jug.length||M.jug.some(j=>j.cpu);let pal,cat;
    if(cpu){pal=elige(Object.keys(DATOS));cat=DATOS[pal].c}else{const l=LARGAS.flatMap(c=>PALABRAS[c].split(' ').filter(w=>w.length>2).map(w=>[w,c]));[pal,cat]=elige(l)}
    const s={n,pal,cat,imp:baraja(rango(n)).slice(0,o.ni===2&&n>5?2:1),pis:o.pis,vue:o.vue,sig:o.sig,adi:o.adi,viv:Array(n).fill(1),ok:Array(n).fill(0),pi:rango(n).map(()=>[]),vo:Array(n).fill(-1),t:ini%n,fase:'ver',emp:0,k:0};s.ni=s.imp.length;return s},
  lema:s=>s.over?'':s.fase==='ver'?'Mirad vuestra palabra':s.fase==='voto'?'Votación':'',
  oculto:s=>s.fase==='ver'||s.fase==='voto',
  turnos:s=>s.auto||s.over?[]:s.fase==='ver'?rango(s.n).filter(p=>!s.ok[p]):s.fase==='voto'?vivos(s).filter(p=>s.vo[p]<0):[s.t],
  jugadas(s,p){return s.fase==='ver'?[1]:s.fase==='voto'?vivos(s).filter(q=>q!==p).map(q=>({a:q})):s.fase==='adi'?[{d:'nada'}]:[...nueva(s,VAGAS).map(d=>({d})),{v:1}]},
  /* por qué no vale una pista; vacío si vale */
  pega(s,p,d){const w=nor(d);if(typeof d!=='string'||!w)return 'Escribe una palabra.';if(d.length>MAXL||/\s/.test(d.trim()))return 'Tiene que ser una sola palabra.';
    if(s.pal&&!s.imp.includes(p)&&!s.rol&&(igual(d,s.pal)||w.includes(nor(s.pal))))return 'No puedes decir la palabra secreta.';if(dichas(s).some(x=>nor(x)===w))return 'Esa ya se ha dicho.';return ''},
  vale(s,p,m){if(s.fase==='ver')return m===1;if(!m||typeof m!=='object')return false;
    if(s.fase==='voto')return Number.isInteger(m.a)&&m.a!==p&&!!s.viv[m.a];
    if(s.fase==='adi')return typeof m.d==='string'&&!!nor(m.d)&&m.d.length<=30;
    return m.v===1||!this.pega(s,p,m.d)},
  aplica(s,p,m){s.k++;
    if(s.fase==='ver'){s.ok[p]=1;if(s.ok.every(Boolean)){vuelta(s,s.vue);s.msg=`Empieza {${s.t}}`}return}
    if(s.fase==='pista'){s.msg='';s.pi[p].push(m.v?VOZ:m.d.trim());s.ult=p;s.q--;s.t=sigue(s,p);if(!s.q){s.fase='voto';s.msg='¿Quién es el impostor?'}return}
    if(s.fase==='voto'){s.vo[p]=m.a;if(!this.turnos(s).length){s.fase='rec';s.msg='';s.tit='Recuento';s.auto=3600}return}
    s.dijo=m.d.trim();s.t=s.sigt;if(igual(m.d,s.pal))return gana(s,true,`{${p}} era el impostor y ha adivinado la palabra: ${s.pal}.`);
    mira(s,`{${p}} era el impostor y ha fallado: dijo «${s.dijo}».`)},
  tic(s){delete s.auto;delete s.tit;s.k++;const c=rango(s.n).map(q=>s.vo.filter(x=>x===q).length),e=maximos(c),plu=s.ni>1?'los impostores':'el impostor';s.ult=-1;
    if(e.length>1){if(s.emp)return gana(s,true,`Segundo empate: gana${s.ni>1?'n':''} ${plu}. La palabra era ${s.pal}.`);s.emp=1;s.msg='Empate. Otra vuelta de palabras.';vuelta(s,1);if(!s.viv[s.t])s.t=sigue(s,s.t);return}
    const x=e[0];s.viv[x]=0;if(s.t===x)s.t=sigue(s,x);
    if(!s.imp.includes(x)){if(!s.sig)return gana(s,true,`{${x}} era inocente. La palabra era ${s.pal}.`);return mira(s,`{${x}} era inocente.`)}
    if(s.adi){s.sigt=s.t;s.t=x;s.fase='adi';s.msg=`{${x}} era ${s.ni>1?'un':'el'} impostor. ¿Sabrá la palabra?`;return}
    mira(s,`{${x}} era ${s.ni>1?'un':'el'} impostor.`)},
  vista(s,p){if(s.over)return s;const r=s.imp.includes(p);s.rol=p>=0&&r?1:0;if(p<0||r)delete s.pal;if(p<0||r&&!s.pis)delete s.cat;s.imp=s.imp.filter(q=>!s.viv[q]);
    if(s.fase==='voto')s.vo=s.vo.map((x,q)=>q===p?x:x<0?-1:-2);return s},
  ia(s,p,nv){
    if(s.fase==='ver')return 1;
    if(s.fase==='pista'){let l=[];
      if(s.rol){const d=deduce(s,p);if(d.length&&(nv||azar(2)))l=nueva(s,DATOS[d[nv===2?0:azar(Math.min(2,d.length))][0]].p);if(!l.length&&s.cat&&GENERAL[s.cat])l=nueva(s,GENERAL[s.cat])}
      else{const D=DATOS[s.pal];if(D){l=nueva(s,D.p).filter(x=>!this.pega(s,p,x));if(!l.length)l=nueva(s,GENERAL[D.c])}}
      l=l.filter(x=>!this.pega(s,p,x));if(!l.length)l=nueva(s,VAGAS).filter(x=>!this.pega(s,p,x));return l.length?{d:elige(l)}:{v:1}}
    if(s.fase==='voto'){const l=vivos(s).filter(q=>q!==p);if(s.rol)return {a:elige(l)};const r=[.9,.4,.16][nv];return {a:mejores(l,q=>sospecha(s,q)+Math.random()*r)[0]}}
    const d=deduce(s,p);return {d:d.length&&Math.random()<[.25,.45,.65][nv]?d[0][0]:elige(Object.keys(DATOS).filter(w=>!s.cat||DATOS[w].c===s.cat).concat('nada'))}},
  info(s,p){if(s.over)return s.imp.includes(p)?'Impostor':'Inocente';if(!s.viv[p])return s.imp.includes(p)?'Impostor':'Fuera';
    return s.fase==='ver'?s.ok[p]?'Listo':'Mirando':s.fase==='voto'?s.vo[p]===-1?'Votando':'Ha votado':'En juego'},
  bajo:(s,p)=>s.viv[p]||s.over?'':'<u class="elim" hidden></u>',
  son(s,toca){const k=(typeof M==='object'?M.num:0)+'|'+s.k;if(k===oido)return [];oido=k;
    return s.fase==='rec'?[[120,0,.5,60,'sine',3],[300,.25,.1],[300,.45,.1],[300,.65,.1],[220,.9,.5,110,'sawtooth',.5]]:toca?'turno':[[480,0,.05,380],[720,.05,.05]]},
  ui(u,v,s,p){if(v==='ver'){u.cam={ver:u.cam&&u.cam.ver===s.k?-1:s.k};return}
    const e=document.getElementById('im-t'),d=(e?e.value:'').trim();if(s.fase==='adi')return nor(d)?{d}:(avisa('Escribe una palabra.'),null);
    const x=this.pega(s,p,d);if(x){avisa(x);if(e)e.focus();return}return {d}},
  pinta(s,yo,u){
    const loc=!!u.gente,sabe=!s.over&&yo>=0&&(!loc||s.fase==='ver'||u.cam&&u.cam.ver===s.k),rol=s.rol;
    const carta=(gr)=>`<div class="imc ${rol?'imp':''} ${gr?'gr':''}"><svg viewBox="-34 -36 68 84" aria-hidden="true">${espia(rol?'#ff2bd6':'#00e5ff',rol)}</svg><div><span>${rol?s.ni>1?'Sois dos, sin saber quién es el otro':'Nadie más lo sabe':'Tu palabra'}</span><strong>${rol?'Eres el impostor':esc(s.pal)}</strong>${s.cat?`<span>Categoría: ${s.cat}</span>`:''}</div></div>`;
    if(s.fase==='ver'&&yo>=0)return `<div class="imver">${carta(1)}<button class="bt pri gr" ${u.puede?dm(1):'disabled'}>${s.ok[yo]?'Esperando a los demás…':'Entendido'}</button></div>`;
    const cabe=s.over?`<div class="imc fin2"><div><span>La palabra era</span><strong>${esc(s.pal)}</strong><span>${s.ni>1?'Impostores':'Impostor'}: ${s.imp.map(i=>u.nom[i]).join(' y ')}</span></div></div>`:
      yo<0?'':sabe?carta(0):`<div class="imc"><button class="bt" ${du('ver')}>Ver mi palabra</button></div>`;
    const ver=s.fase==='rec'||s.over,vota=s.fase==='voto'&&u.puede;
    const J=rango(s.n).map(i=>{const puede=vota&&s.viv[i]&&i!==yo,vs=ver?rango(s.n).filter(q=>s.vo[q]===i):[],fuera=!s.viv[i],im=(s.over||fuera)&&s.imp.includes(i),T=puede?'button':'div';
      return `<${T} class="imj ${fuera?'fue':''} ${im?'imp':''} ${s.fase==='pista'&&s.t===i?'act':''} ${ver&&!s.over&&vs.length&&vs.length===Math.max(...rango(s.n).map(z=>s.vo.filter(q=>q===z).length))?'mas':''}" style="--c:${u.col[i]}" ${puede?dm({a:i}):''}><header>${avata(u,i)}<b>${u.nom[i]}${i===yo&&!loc?' (tú)':''}</b>${im?'<em>Impostor</em>':fuera?'<em>Fuera</em>':''}</header><p>${s.pi[i].map((x,z)=>`<span class="${s.ult===i&&z===s.pi[i].length-1?'nue':''}">${x===VOZ?'En voz alta':esc(x)}</span>`).join('')}</p>${vs.length?`<footer>${vs.map(q=>avata(u,q).replace('<i ',`<i title="${u.nom[q]}" `)).join('')}<b>${vs.length} ${vs.length>1?'votos':'voto'}</b></footer>`:''}${puede?'<footer><b class="vt">Votar</b></footer>':''}</${T}>`}).join('');
    const esc2=u.puede&&(s.fase==='pista'||s.fase==='adi')?`<div class="imd"><input id="im-t" data-intro="#im-ok" maxlength="${s.fase==='adi'?30:MAXL}" autocomplete="off" placeholder="${s.fase==='adi'?'¿Cuál era la palabra?':'Una palabra relacionada'}" aria-label="Tu palabra"><button class="bt pri" id="im-ok" ${du('di')}>${s.fase==='adi'?'Adivinar':'Decir'}</button>${s.fase==='pista'&&u.sincpu?`<button class="bt" ${dm({v:1})}>La digo en voz alta</button>`:''}</div>`:'';
    return `<div class="imm n${s.n>8?'12':s.n>6?'8':s.n>4?'6':s.n}">${cabe}<div class="img">${J}</div>${esc2}</div>`},
  _:{DATOS,GENERAL,VAGAS,igual,nor,arte:()=>`<ellipse cx="80" cy="103" rx="62" ry="5" fill="#000" opacity=".45"/><g transform="translate(36 60) scale(.9)">${espia('#00e5ff',0)}</g><g transform="translate(124 60) scale(.9)">${espia('#00e5ff',0)}</g><g transform="translate(80 46) scale(1.220)">${espia('#ff2bd6',1)}</g>`}
};
}
