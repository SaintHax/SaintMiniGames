/* ======================= AVATAR =======================
   Cada avatar es un código corto (un carácter por rasgo, en base 36). Con él, cualquier pantalla dibuja la misma cara.
   Lienzo de 200 x 200. Cráneo desde y=34, ojos en y=98 (x=80 y x=120), boca en y=131, barbilla cerca de y=148, orejas en y=101.
   La luz viene de arriba a la izquierda: el pelo, los gorros y las gafas dan sombra sobre la cara. */
const AVA=(()=>{
  const PIEL=['#ffe0c7','#f8cfab','#ecb78d','#d69c6c','#bd8055','#9c6440','#7b4a30','#573424'];
  const PELO=['#2b2735','#4a2f22','#70452b','#9a663a','#e0ad4c','#f0dcaa','#c8552a','#8c2a30','#c9ccd8','#7d8294','#3563e0','#ee5fb0'];
  const OJO=['#7b4a26','#4a2c1c','#2f86dc','#63b3dc','#2f9c64','#8a8f3c','#7f8798'];
  const TELA=['#2f7dff','#00b8d4','#12a594','#2ecc71','#ffb61f','#ff6a3d','#ff3b5c','#ff2bd6','#9d6bff','#5b3df0','#e8eaf6','#2a2740'];
  const FONDO=[...TELA.slice(0,10),'#3a3560','#0f3d4a'];
  const claro=(c,t=.3)=>mezcla(c,'#ffffff',t),osc=(c,t=.3)=>mezcla(c,'#150b1e',t),ORO='#f6b93b';
  const R=(d,c,x='')=>`<path d="${d}" fill="${c}" ${x}/>`,L=(d,c,w,x='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`,E=(x,y,a,b,c,e='')=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}" ${e}/>`,O=(x,y,r,c,e='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${e}/>`;
  const voltea=t=>`<g transform="matrix(-1 0 0 1 200 0)">${t}</g>`,espejo=t=>t+voltea(t),nada=()=>'',op=(t,o)=>`<g opacity="${o}">${t}</g>`;
  /* Degradados: se crean la primera vez que hacen falta */
  const GR=new Set(),defs=()=>document.querySelector('defs'),G=(a,b,dir='v')=>{const id='ag'+dir+a.slice(1)+b.slice(1);if(!GR.has(id)){GR.add(id);if(typeof document!=='undefined')defs().insertAdjacentHTML('beforeend',dir==='r'?`<radialGradient id="${id}" cx=".42" cy=".3" r=".8"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`:`<linearGradient id="${id}" x1="${dir==='d'?'.1':'0'}" y1="0" x2="${dir==='d'?'.9':'0'}" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`)}return `url(#${id})`};

  /* ---------- Cabeza: el lado derecho de la mandíbula; el izquierdo es su reflejo ---------- */
  const cabeza=p=>{const n=p.length,inv=[];for(let i=n-1;i>0;i-=3){const q=i>=3?p[i-3]:[146,88];inv.push([p[i-1],p[i-2],q])}
    return 'M54 88C54 52 74 34 100 34C126 34 146 52 146 88'+[0,3,6].filter(i=>i<n).map(i=>`C${p.slice(i,i+3).map(q=>q.join(' ')).join(' ')}`).join('')+inv.map(s=>`C${s.map(([x,y])=>`${200-x} ${y}`).join(' ')}`).join('')+'z'};
  const CAB=[['Ovalada',[[146,112],[139,127],[126,138],[118,145],[109,148],[100,148]]],['Redonda',[[148,118],[134,146],[100,146]]],['Cuadrada',[[146,104],[146,119],[141,129],[135,141],[120,148],[100,148]]],['Alargada',[[146,114],[139,133],[125,146],[117,153],[108,155],[100,155]]],['Corazón',[[146,108],[135,126],[118,141],[111,147],[105,149],[100,149]]],['Mandíbula',[[146,102],[147,116],[142,126],[137,137],[126,145],[116,149],[110,151],[105,151],[100,151]]]].map(([n,p])=>[n,cabeza(p)]);
  const BARBA='M30 122L53 89H57C58 107 66 117 79 119C88 115 112 115 121 119C134 117 142 107 143 89H147L170 122V200H30z';
  /* Ojo derecho en su sitio (0,0); hacia fuera es +x. Blanco del ojo, pestaña, iris y a qué altura mira */
  const FOJ=[['M-11.500 2.500C-8-7 5-9.500 12.500-1.500C9 6.500-5 8.500-11.500 2.500z','M-12.500 3C-8.500-8.500 6-12 14.500-2.500C6-7.500-5-6-12.500 3z',6.700],
    ['M-11.500 2C-9-9.500 7-11 12.500-2C9 7.500-5 9-11.500 2z','M-12.500 2.500C-9.500-12 8-14 13.500-4.500L20-9.500C18.500-3.500 15.500-1 12.500-.5C7-8-5-7.500-12.500 2.500z',7.300],
    ['M-12.500 1C-10-13 9-14 13-1C10 10-8 11-12.500 1z','M-13.500 2C-11-15.500 10-17 14.500-1.500C8-11.500-7-11-13.500 2z',8.600],
    ['M-8.500 1.500C-6-5.500 4-7 9-1C7 5-4 6.500-8.500 1.500z','M-9.500 2C-7-7 5-9 10.500-2C5-5.500-4-4.500-9.500 2z',5],
    ['M-11.500 3.500C-5-4 5-7.500 13.500-5.500C10 4-4 7-11.500 3.500z','M-13 4.500C-6-6.500 6-11 16.500-7.500C7-7-3-4-13 4.500z',5.800],
    ['M-11.500 1C-5-1.800 5-2.600 12.500-.5C9 7-5 8.500-11.500 1z','M-12.500 1.500C-5-4 6-5 14.500-1C6-1.800-4-1.200-12.500 1.500z',6.500]];
  const CIERRA=['M-12.500 4C-7-9 7-9.500 13 3C7-4-6-4-12.500 4z','M-12.500-2C-6 5 6 6 14-3C8 9.500-7 9-12.500-2z'];
  let listo=false;
  const prepara=()=>{if(listo||typeof document==='undefined')return;listo=true;defs().insertAdjacentHTML('beforeend',CAB.map((c,i)=>`<clipPath id="avc${i}"><path d="${c[1]}"/></clipPath>`).join('')+FOJ.map((f,i)=>`<clipPath id="avo${i}"><path d="${f[0]}"/></clipPath>`).join('')+`<clipPath id="avg"><path d="M46 56C80 50 120 50 154 56C170 62 180 82 184 108V200H16V108C20 82 30 62 46 56z"/></clipPath><clipPath id="avb"><path d="${BARBA}"/></clipPath><clipPath id="avr"><rect width="200" height="200"/></clipPath>`)};
  const dentro=(c,t)=>`<g clip-path="url(#avc${c})">${t}</g>`;

  /* ---------- Pelo: [nombre, detrás de todo, sobre la ropa, delante]. Cada trozo recibe {H, g, s, l}: color, degradado, sombra y luz ---------- */
  const mata=(d,som=[],luz=[])=>c=>R(d,c.g)+som.map(x=>L(x,c.s,2,'opacity=".55"')).join('')+luz.map(x=>L(x,c.l,2.600,'opacity=".6"')).join(''),junta=(...f)=>c=>f.map(x=>x(c)).join('');
  const LADOS=c=>espejo(R('M53.500 97C49 78 50 62 60 50L72 54C62 64 60 80 59 96C57.500 98 55 98.500 53.500 97z',c.H,'opacity=".62"'));
  const CASCO='M53.500 94C48 54 66 32 100 32C134 32 152 54 146.500 94C145 95 143 94.500 142.500 92C142 77 139 67 130 60C112 54 88 54 70 60C61 67 58 77 57.500 92C57 94.500 55 95 53.500 94z';
  const ATRAS=mata('M53.500 97C47 68 50 43 68 30C84 18 116 18 132 30C150 43 153 68 146.500 97C145 98 143 97 142.500 95C142 80 139 67 130 58C115 46 85 46 70 58C61 67 58 80 57.500 95C57 97 55 98 53.500 97z',['M74 55C74 43 80 32 90 24M90 49C89 40 92 30 97 22M110 49C111 40 108 30 104 22M126 55C126 43 120 32 111 24'],['M62 54C64 43 72 34 80 29M82 50C82 41 86 33 91 28']);
  const RAYA=mata('M51.500 112C41 62 56 25 100 23C144 25 159 62 148.500 112C146 94 143 76 129 64C115 54 105 46 100 36C95 46 85 54 71 64C57 76 54 94 51.500 112z',['M64 70C76 58 90 48 96 34M58 82C62 64 72 48 84 38M136 70C124 58 110 48 104 34M142 82C138 64 128 48 116 38'],['M60 60C64 46 74 35 86 30M114 30C124 33 132 40 136 47']);
  const FLEQ=mata('M51.500 114C41 60 58 23 100 23C142 23 159 60 148.500 114C146 104 144 90 143 75C141 74 139 72.500 137.500 71C133 74 129 75 125 75L122 71C117 75 111 76.500 104 76.500L101 72C96 76 88 76.500 81 75.500L78 71C73 75 67 74.500 62.500 71C60.500 73 58.500 74.500 57 75C56 90 54 104 51.500 114z',['M78 70C77 54 82 40 90 30M101 71C100 56 101 42 103 30M122 70C123 56 119 42 114 31M57 74C56 60 61 46 70 37M143 74C144 60 139 46 130 37'],['M66 56C68 44 76 35 86 30M90 56C90 46 92 38 95 33']);
  const PEGADO=mata('M53.500 97C46 60 58 25 100 24C142 25 154 60 146.500 97C145 98 143 97 142.500 94C141 76 126 62 100 44C74 62 59 76 57.500 94C57 97 55 98 53.500 97z',['M62 70C66 52 80 38 97 32M138 70C134 52 120 38 103 32M76 58C82 48 90 40 98 37M124 58C118 48 110 40 102 37'],['M60 58C64 45 73 36 84 31']);
  const LARGO=mata('M46 84C34 16 166 16 154 84C156 116 166 146 164 200H36C34 146 44 116 46 84z',['M54 120C50 146 48 170 50 196M146 120C150 146 152 170 150 196']);
  const MECHON=c=>espejo(mata('M50 104C42 132 38 160 44 196C58 190 68 170 65 146C63 130 58 118 56 104z',['M54 126C50 148 50 168 52 186'],['M48 134C45 150 44 162 45 174'])(c));
  /* Rizos: contorno de ondas y bucles por dentro */
  const ondas=(p,r)=>p.slice(1).map(([x,y])=>`A${r} ${r} 0 0 1 ${x} ${y}`).join(''),arco=(n,rx,ry,cy,a,b)=>rango(n).map(i=>{const t=Math.PI*(a+(b-a)*i/(n-1));return [+(100-Math.cos(t)*rx).toFixed(1),+(cy-Math.sin(t)*ry).toFixed(1)]});
  const bucles=(l,r=5)=>c=>l.map(([x,y],i)=>L(`M${x-r} ${y+r*.5}A${r} ${r} 0 1 1 ${x+r*.7} ${y+r*.7}`,i%3?c.s:c.l,2,`opacity="${i%3?.5:.6}"`)).join('');
  const rizada=(n,rx,ry,cy,a,b,r)=>{const o=arco(n,rx,ry,cy,a,b),h=[[141,84],[137,71],[127,61],[114,57],[100,59],[86,57],[73,61],[63,71],[59,84]];return 'M'+o[0].join(' ')+ondas(o,r)+`L142 95`+h.map(([x,y])=>`A7.500 7.500 0 0 1 ${x} ${y}`).join('')+'L58 95z'};
  const trenza=c=>espejo(rango(5).map(i=>{const y=118+i*15,a=11-i*.9;return R(`M50 ${y-9}C${50-a*1.300} ${y-6} ${50-a} ${y+7} 50 ${y+10}C${50+a} ${y+7} ${50+a*1.300} ${y-6} 50 ${y-9}z`,c.g)+L(`M${50-a*.6} ${y-3}Q50 ${y+1} ${50+a*.2} ${y+8}`,c.s,1.800,'opacity=".6"')}).join(''));
  const cuerda=(d,c)=>L(d,c.s,11)+L(d,c.H,8.500)+L(d,c.l,8,'stroke-dasharray="1.500 7" stroke-linecap="butt" opacity=".35"');
  const goma=(x,y,g=0)=>`<rect x="${x-7}" y="${y-3.500}" width="14" height="7" rx="3.500" fill="#ff4f8b" transform="rotate(${g} ${x} ${y})"/>`;
  const PEL=[
    ['Calvo',nada,nada,()=>R('M68 58C72 47 82 41 94 40C86 45 78 50 72 60C70 62 67 61 68 58z','#fff','opacity=".38"')],
    ['Rapado',nada,nada,c=>R(CASCO,c.H,'opacity=".62"')+L('M68 50C74 42 84 38 94 37','#fff',3,'opacity=".14"')],
    ['Corto',nada,nada,mata('M53.500 98C45 70 46 42 68 28C86 17 118 17 135 29C154 42 155 70 146.500 98C145 99 143 98 142.500 96C142 84 140 74 135 66C118 69 96 67 81 57C76 65 64 69 60 80C58.500 86 58 91 57.500 96C57 98 55 99 53.500 98z',['M81 57C94 52 100 43 110 35M98 63C111 59 120 50 126 40M116 66C126 62 133 55 138 48'],['M60 56C63 43 74 32 90 28M88 47C95 43 99 38 104 34'])],
    ['Degradado',nada,nada,junta(LADOS,mata('M59 60C50 34 70 18 99 18C130 17 150 33 141 60C136 54 130 57 125 53C119 58 111 53 105 56C98 52 91 57 84 53C76 57 68 54 59 60z',['M84 53C82 42 86 32 92 26M105 55C104 44 108 34 113 28M125 53C127 44 128 38 127 32'],['M66 46C68 36 76 28 86 25M95 42C96 35 99 30 102 27']))],
    ['Raya al lado',nada,nada,junta(mata('M53.500 97C47 70 52 43 77 30C82 42 76 56 65 64C60 72 58.500 86 57.500 95C57 97 55 98 53.500 97z',['M58 76C60 62 66 50 74 42']),mata('M74 32C94 13 134 17 147 44C153 60 151 80 146.500 97C145 98 143 97 142.500 95C142 82 140 73 135 66C114 67 86 59 74 32z',['M82 33C96 50 116 57 138 59M92 26C108 41 126 47 145 51'],['M98 23C114 28 128 34 138 43']))],
    ['Hacia atrás',nada,nada,ATRAS],
    ['Tupé',nada,nada,junta(LADOS,mata('M61 62C47 44 56 26 78 26C88 9 130 8 146 26C154 38 149 53 140 62C133 51 119 49 105 53C90 57 74 51 61 62z',['M71 52C74 38 96 28 124 33M90 54C95 43 114 37 136 44'],['M70 37C76 31 84 29 92 28M96 20C108 16 122 17 132 23']))],
    ['De punta',nada,nada,junta(LADOS,mata('M58 62C54 54 50 48 46 42C52 44 57 45 62 44C60 36 58 30 57 22C64 26 71 29 77 31C79 23 82 17 86 10C91 17 96 23 100 27C104 20 109 14 115 9C117 16 119 23 121 29C128 25 134 22 142 19C141 28 140 35 138 42C144 42 149 42 155 40C150 47 145 54 142 62C130 53 122 56 114 53C105 57 96 52 86 56C76 53 68 56 58 62z',['M77 33C78 40 80 46 84 51M100 29C100 37 101 44 103 50M121 31C120 39 120 45 121 51'],['M64 34C67 41 69 45 73 49M88 20C89 28 90 34 93 40M112 20C110 27 109 32 110 38']))],
    ['Despeinado',nada,nada,mata('M53.500 98C43 78 43 60 50 49C46 46 43 41 42 35C49 38 54 38 59 36C63 25 72 19 81 19C79 14 80 10 82 7C88 14 96 17 104 16C113 11 123 11 132 15C130 18 130 21 131 23C142 26 149 34 151 43C155 43 158 42 161 39C160 49 156 55 152 59C155 74 152 87 146.500 98L142.500 93C142 83 140 76 136 69C134 75 130 79 125 81C127 73 125 67 121 61C115 71 106 77 95 79C101 72 102 66 100 59C92 69 81 75 69 75C73 71 75 67 75 61C66 69 60 80 57.500 94z',['M75 60C80 54 82 46 84 40M100 58C106 50 108 42 108 34M121 60C127 52 128 44 126 36'],['M60 52C64 42 72 33 82 30M92 44C96 38 99 32 100 27'])],
    ['Rizado corto',nada,nada,junta(mata(rizada(12,50,47,76,-.1,1.100,9.500)),bucles([[66,54],[80,45],[95,48],[110,44],[124,49],[136,58],[72,37],[88,33],[104,31],[120,35],[56,70],[145,72]]))],
    ['Afro',c=>R('M'+arco(17,64,64,72,-.28,1.280)[0].join(' ')+ondas(arco(17,64,64,72,-.28,1.280),10)+'z',c.g),nada,junta(mata(rizada(13,56,52,74,-.1,1.100,9.500)),bucles([[62,48],[76,38],[92,42],[108,36],[124,43],[138,52],[82,24],[100,20],[118,25],[54,66],[146,70],[70,60],[130,58]]))],
    ['Rizado largo',c=>{const l=[[50,64],[40,80],[46,96],[36,112],[42,130],[34,148],[46,164],[62,172]];return espejo('<path d="M100 40L'+l[0].join(' ')+l.slice(1).map(([x,y])=>`A10 10 0 0 0 ${x} ${y}`).join('')+`L100 172z" fill="${c.H}"/>`)+bucles([[48,100],[46,122],[46,146],[154,100],[154,122],[154,146],[56,158],[146,160]],6)(c)},nada,junta(mata(rizada(12,54,50,77,-.12,1.120,10)),bucles([[64,52],[78,43],[94,47],[110,42],[125,48],[138,58],[74,33],[92,30],[110,29],[126,35],[54,70],[146,72]]))],
    ['Media melena',mata('M47 80C36 18 164 18 153 80C154 102 162 126 156 146C146 158 124 156 118 150H82C76 156 54 158 44 146C38 126 46 102 47 80z',['M52 118C49 130 49 140 53 149M148 118C151 130 151 140 147 149']),nada,RAYA],
    ['Flequillo recto',mata('M47 80C36 17 164 17 153 80V128C152 142 136 146 126 142H74C64 146 48 142 47 128z',['M52 112V136M148 112V136']),nada,FLEQ],
    ['Largo liso',LARGO,MECHON,RAYA],
    ['Largo con flequillo',LARGO,MECHON,FLEQ],
    ['Ondulado',mata('M46 80C34 16 166 16 154 80C152 98 168 108 163 126C160 142 174 152 166 172C164 182 166 192 168 200H32C34 192 36 182 34 172C26 152 40 142 37 126C32 108 48 98 46 80z',['M48 112C42 126 54 138 46 154C42 166 48 178 46 192M152 112C158 126 146 138 154 154C158 166 152 178 154 192']),c=>espejo(mata('M50 104C36 122 50 136 40 154C34 168 42 184 40 196C58 190 70 174 62 158C56 146 68 134 56 104z',['M52 122C46 136 56 146 50 160C46 170 50 180 48 188'],['M46 124C42 136 50 144 44 158'])(c)),RAYA],
    ['Coleta alta',junta(mata('M104 26C124-2 166 10 168 50C170 84 154 104 166 140C142 136 130 112 138 82C144 56 130 38 104 38z',['M140 24C158 36 156 62 150 84C146 100 150 116 156 128'],['M130 16C148 18 160 32 161 50'])),nada,junta(ATRAS,()=>goma(113,24,-32))],
    ['Dos coletas',c=>espejo(mata('M58 52C34 34 18 56 24 88C28 112 22 126 14 142C38 140 54 120 51 92C49 74 52 66 62 62z',['M42 58C30 70 36 92 36 108C36 120 32 128 27 135'],['M36 54C26 62 27 78 30 90'])(c)+goma(56,57,48)),nada,PEGADO],
    ['Moño',c=>O(100,21,15,c.g)+L('M90 16C94 9 106 8 111 15M92 25C98 17 108 18 110 26',c.s,2,'opacity=".55"')+L('M89 20C90 14 94 11 98 10',c.l,2.400,'opacity=".6"'),nada,junta(ATRAS,()=>L('M90 31Q100 27 110 31','#ff4f8b',5))],
    ['Trenzas',nada,c=>trenza(c)+espejo(goma(50,188)),PEGADO],
    ['Rastas',c=>[['M62 54C40 70 44 108 38 148'],['M60 60C48 84 54 120 49 166'],['M138 54C160 70 156 108 162 148'],['M140 60C152 84 146 120 151 166']].map(([d])=>cuerda(d,c)).join(''),nada,c=>ATRAS(c)+['M100 25C100 34 100 40 100 48','M84 27C79 36 77 44 77 53','M116 27C121 36 123 44 123 53','M70 33C61 43 58 56 57 72','M130 33C139 43 142 56 143 72'].map(d=>cuerda(d,c)).join('')],
    ['Entradas',nada,nada,mata('M53.500 97C47 68 52 42 74 32C90 25 110 25 126 32C148 42 153 68 146.500 97C145 98 143 97 142.500 95C142 79 139 64 129 52C125 46 119 46 115 53C108 58 92 58 85 53C81 46 75 46 71 52C61 64 58 79 57.500 95C57 97 55 98 53.500 97z',['M88 53C86 44 90 36 96 30M112 53C114 44 110 36 105 30'],['M62 56C65 46 72 39 80 35'])]
  ];

  /* ---------- Cejas (como los ojos: hacia fuera es +x), ojos, nariz y boca ---------- */
  const CEJ=[['Normales','M-12.500-.5C-5-6 6-7 14.500 1.500C6-1-4 0-11 5C-13.500 4-13.500 1-12.500-.5z'],['Finas','M-12 1C-4-4.500 6-5.500 14 1.500C6-2-4-1.500-11.500 3.500z'],['Pobladas','M-13.500-2.500C-5-9.500 8-9.500 16 1C8 1-3 1.500-11.500 7C-15 5-15 0-13.500-2.500z'],['Enfadadas','M-13 4C-4-1 5-6 13-8.500C16-7.500 16-4.500 14-3C6-1.500-3 4-10.500 9.500C-14 9-14.500 6-13 4z'],['Tristes','M-12.500-6C-4-6.500 7-2 15 6C6 3-4 0-12 .5C-14-1-14-4.500-12.500-6z'],['Arqueadas','M-12.500 2C-6-4 1-11 7-8C11-6 13-1 15 4C10-1 7-4 3.500-3.500C-2-2.500-7 2-11.500 6C-13.500 5-13.500 3-12.500 2z'],['Rectas','M-12.500-3C-4-5 7-5 15-.5C7 1-4 2-12 3C-14 1.500-14-1.500-12.500-3z'],['Cortas','M-7.500-3C0-7 7-6 11.500-.5C5 0-1 .500-6.500 4C-9 2.500-9-1.500-7.500-3z']];
  const OJS=['Normales','Con pestañas','Grandes','Pequeños','Rasgados','Dormidos','Contentos','Guiño'].map(x=>[x]);
  function unOjo(i,lado,col,P,S){
    const en=t=>`<g transform="translate(${100+lado*20} 98)${lado<0?' scale(-1 1)':''}">${t}</g>`,NEG='#24151f';
    if(i===6||i===7&&lado>0)return en(R(CIERRA[i===6?0:1],NEG));
    const k=i===7?0:i,[b,p,r]=FOJ[k],y=k===5?1.500:k===4?-1:-.5;
    return en((k===5?R('M-12 1.500C-8-9.500 7-11 13.500-1C6-2.600-5-1.800-12 1.500z',osc(S,.08)):L('M-11-4C-6-12.500 6-14 13-6.500',osc(S,.25),1.500,`opacity="${k===2||k===1?0:.55}"`))+R(b,'#fff'))+`<g transform="translate(${100+lado*20} 98)"><g clip-path="url(#avo${k})"${lado<0?' transform="scale(-1 1)"':''}>${O(.5,y,r,G(osc(col,.35),claro(col,.25)))}${O(.5,y,r*.5,'#120a12')}<path d="M-16-16H18V-4C8-8-6-7-16 1z" fill="#3a2236" opacity=".18"/></g>${O(-r*.34,y-r*.36,r*.3,'#fff')}${O(r*.36,y+r*.38,r*.15,'#fff','opacity=".75"')}</g>`+en(R(p,NEG))}
  const fosas=(c,d)=>L(d,c,2.300);
  const NAR=[['Normal',(S,c)=>R('M101 99C102 107 109 111 108.500 116C107 120 102 120 99 119.500C103 115 101 107 101 99z',S,'opacity=".55"')+fosas(c,'M92.500 114.500C93 118 97 117.500 100 119.500C103 117.500 107 118 107.500 114.500')],['Pequeña',(S,c)=>E(102,113,5.500,4.500,S,'opacity=".4"')+fosas(c,'M95.500 115.500Q100 119 104.500 115.500')],['Redonda',(S,c)=>O(100,112,8.500,S,'opacity=".5"')+E(97,108.500,3.200,2.300,'#fff','opacity=".4"')+fosas(c,'M91.500 114.500C94 120.500 106 120.500 108.500 114.500')],['Ancha',(S,c)=>R('M101 100C103 107 113 110 113 115C111 120 104 119.500 100 119.500C103 114 101 107 101 100z',S,'opacity=".5"')+fosas(c,'M88.500 112.500C88 117.500 92 118.500 95 117.500M95 117.500Q100 121 105 117.500M105 117.500C108 118.500 112 117.500 111.500 112.500')],['Larga',(S,c)=>R('M101 92C103 104 109 112 108 118C106 122.500 102 122.500 99 122C104 116 101 104 101 92z',S,'opacity=".6"')+fosas(c,'M93 117C94 121 97 120.500 100 122.500C103 120.500 106 121 107 117')],['Respingona',(S,c)=>R('M102 101C102 107 107 110 108 114C105 118 101 117 98 116.500C102 113 101 107 102 101z',S,'opacity=".5"')+fosas(c,'M93.500 113.500C95 117 98 116 100 116.500C102 116 105 117 106.500 113.500')]];
  const DI='#fff',LEN='#f2738a',INT='#6a1b30',BOC=[
    ['Sonrisa',(c,l,S)=>R('M85 126.500C92 133.500 108 133.500 115 126.500C110 139.500 90 139.500 85 126.500z',c)+L('M95 142Q100 143.500 105 142',S,2,'opacity=".6"')],
    ['Sonrisa amplia',()=>R('M83.500 125C94 128 106 128 116.500 125C115.500 137.500 108.500 142 100 142C91.500 142 84.500 137.500 83.500 125z',INT)+R('M86 126C95 128.700 105 128.700 114 126C113.500 130.500 112 132.300 108 132.800C103 133.500 97 133.500 92 132.800C88 132.300 86.500 130.500 86 126z',DI)+R('M91 139.800C94 135.500 106 135.500 109 139.800C104 142.700 96 142.700 91 139.800z',LEN)],
    ['Carcajada',()=>R('M81.500 122.500C93 125.500 107 125.500 118.500 122.500C119 137 111 144 100 144C89 144 81 137 81.500 122.500z',INT)+R('M84 123.700C94 126.500 106 126.500 116 123.700C115.500 128.800 113.500 130.500 109 131C103 131.700 97 131.700 91 131C86.500 130.500 84.500 128.800 84 123.700z',DI)+R('M89 140.500C92 134.500 108 134.500 111 140.500C105 144.800 95 144.800 89 140.500z',LEN)],
    ['Seria',(c,l,S)=>R('M87.500 130.500C95 128 105 128 112.500 130.500C105 133.500 95 133.500 87.500 130.500z',c)+L('M95 138.500Q100 140 105 138.500',S,2,'opacity=".6"')],
    ['Pícara',(c,l,S)=>R('M86.500 130C96 134.500 108 132.500 115.500 123.500C115 136.500 97 141 86.500 130z',c)+L('M117.500 121Q119.500 123 119 125.500',c,1.800)],
    ['Labios',(c,l)=>R('M85 130.500C90 126 95 123 100 125.800C105 123 110 126 115 130.500C106 129.800 94 129.800 85 130.500z',osc(l,.18))+R('M85 130.500C94 131.800 106 131.800 115 130.500C110 140 90 140 85 130.500z',l)+L('M94 135.300Q100 136.800 105 135.300','#fff',1.800,'opacity=".45"')],
    ['Lengua',c=>R('M84.500 126C94 131 106 131 115.500 126C112 136 88 136 84.500 126z',INT)+R('M92.500 131.500C97 130 103 130 107.500 131.500V138C107.500 147 92.500 147 92.500 138z',LEN)+L('M100 133V139',osc(LEN,.25),1.500)],
    ['Sorpresa',()=>E(100,132.500,7,8.500,INT)+E(100,137.300,4.500,3,LEN)+R('M95 127C97.500 124.500 102.500 124.500 105 127C102 128.500 98 128.500 95 127z',DI)],
    ['Triste',(c,l,S)=>R('M86.500 136C92 126 108 126 113.500 136C107 131.500 93 131.500 86.500 136z',c)+L('M95 140.500Q100 139 105 140.500',S,2,'opacity=".6"')]];

  /* ---------- Barba y bigote: siguen la forma de la mandíbula ---------- */
  const HUECO='M83 131C86 124.500 114 124.500 117 131C113 142.500 87 142.500 83 131z',BIGO='M100 121C92 116 81 120 75 129.500C84 131.500 94 130 100 125.500C106 130 116 131.500 125 129.500C119 120 108 116 100 121z';
  const pelos=(l,c)=>l.map(d=>L(d,c.s,1.800,'opacity=".5"')).join('');
  const entera=(c,h,P,an)=>`<g clip-path="url(#avb)">${R(CAB[h][1],c.gb,`stroke="${c.H}" stroke-width="${an}" stroke-linejoin="round"`)}</g>`+R(HUECO,P);
  const BAR=[['Sin barba',nada],['De tres días',(c,h)=>dentro(h,R(BARBA,c.H,'opacity=".26"'))],
    ['Bigote',c=>R(BIGO,c.g)+pelos(['M92 121C87 122 83 125 80 128M108 121C113 122 117 125 120 128'],c)],
    ['Bigote fino',c=>espejo(R('M99 122.500C93 119 85 121.500 79 127.500C86 126.500 94 126.500 99 124.800z',c.H))],
    ['Perilla',c=>R('M89 141.500C95 139.500 105 139.500 111 141.500C113 152 107 163 100 164C93 163 87 152 89 141.500z',c.g)+pelos(['M96 146V156M104 146V156'],c)],
    ['Candado',(c,h,P)=>R('M80 128C84 116 94 117 100 120C106 117 116 116 120 128C124 144 116 162 100 163C84 162 76 144 80 128z',c.g)+R(HUECO,P)+pelos(['M94 148V156M106 148V156'],c)],
    ['Corta',(c,h,P)=>op(entera(c,h,P,0),.82)+R(HUECO,P)],
    ['Completa',(c,h,P)=>entera(c,h,P,11)+pelos(['M70 128C74 138 82 145 90 148M130 128C126 138 118 145 110 148M100 146V153'],c)],
    ['Larga',(c,h,P)=>`<g clip-path="url(#avb)">${R('M50 88C46 136 66 186 100 192C134 186 154 136 150 88z',c.gb)}</g>`+R(HUECO,P)+pelos(['M68 126C72 146 82 164 92 176M132 126C128 146 118 164 108 176M90 148C92 158 96 168 99 176M110 148C108 158 104 168 101 176'],c)]];

  /* ---------- Detalles: [nombre, en la cara, pegado a cada ojo] ---------- */
  const DET=[['Nada',nada,nada],['Pecas',c=>[[66,112],[72,116],[78,111],[70,121],[80,119],[134,112],[128,116],[122,111],[130,121],[120,119],[97,107],[103,108]].map(([x,y],i)=>E(x,y,1.700,1.400,c,`opacity="${.55+i%3*.12}"`)).join(''),nada],['Lunar',()=>O(117,122,1.900,'#3a1c18'),nada],['Colorete',()=>espejo(E(68,116,10,6.500,'#ff4f74','opacity=".34"')),nada],['Sombra de ojos',nada,()=>R('M-12 1C-10-13 8-17 17-7C15-3 13-2 12-1C6-9-5-8-12 1z','#8d5bd6','opacity=".6"')],['Delineado',nada,()=>R('M-8-4C0-11 9-10 13-4.500L22-11C20-2 15 1 11 1C7-6-1-7-8-4z','#24151f')],['Arrugas',c=>L('M82 62Q100 57 118 62M86 54Q100 50 114 54',c,1.800,'opacity=".4"')+espejo(L('M60 104L55 108M61 98L56 98M85 119C81 122 79 126 79 130',c,1.800,'opacity=".45"')),nada],['Cicatriz',()=>L('M126 74C129 86 133 100 134 114','#fff',4,'opacity=".35"')+L('M126 74C129 86 133 100 134 114M125 84L132 81M129 110L137 107','#b0505a',2,'opacity=".8"'),nada]];

  /* ---------- Gafas: [nombre, dibujo(color)] ---------- */
  const PAT='M63 95L54 92',brillo=(o=.13)=>`<path d="M68 106L78 88H84L74 106z M108 106L118 88H124L114 106z" fill="#fff" opacity="${o}"/>`;
  const montura=(forma,c,w,lente='#dff4ff',o=.2,pu='M95 95C98 92 102 92 105 95')=>espejo(R(forma,lente,`fill-opacity="${o}" stroke="${osc(c,.25)}" stroke-width="${w+1.400}" stroke-linejoin="round"`)+L(PAT,osc(c,.2),w))+L(pu,c,w)+espejo(R(forma,'none',`stroke="${c}" stroke-width="${w}" stroke-linejoin="round"`));
  const CUA='M69 86H89Q96 86 95.500 93L94.500 104Q94 111 87 111H72Q65 111 64.500 104L63.500 93Q63 86 69 86z',SOL='M62 87C72 84 86 84 96 88C97 100 92 112 79 112C66 112 61 100 62 87z',AVI='M63 88C72 84 88 84 95 89C97 101 91 115 79 115C67 115 61 101 63 88z';
  const GAF=[['Sin gafas',nada],['Cuadradas',c=>montura(CUA,c||'#c9cfdf',2.600)+brillo()],['Redondas',c=>montura('M79.500 82A15.500 15.500 0 1 0 79.510 82z',c||ORO,2.600)+brillo()],['De pasta',c=>montura(CUA,c||'#26202f',5)+brillo()],['De gato',c=>montura('M58 82C70 84 90 84 95 92C98 104 90 112 79 112C66 112 63 98 58 82z',c||'#e23d78',4)+brillo()],['De sol',c=>montura(SOL,c||'#17131f',3.600,G('#15121d','#4a4560'),1)+brillo(.26)],['Aviador',c=>montura(AVI,ORO,2.400,G(c?osc(c,.35):'#3a3a4a',c?claro(c,.25):'#c98d5a'),.94)+L('M93 88H107',ORO,2.400)+brillo(.26)]];
  /* Pendientes: cuelgan del lóbulo (54, 113) */
  const aro=x=>`<circle cx="${x}" cy="120.500" r="7" fill="none" stroke="#8a5a10" stroke-width="3.600"/><circle cx="${x}" cy="120.500" r="7" fill="none" stroke="#ffd56b" stroke-width="2.200"/>`;
  const PEN=[['Ninguno',nada],['Aros',()=>aro(54)+aro(146)],['Perlas',()=>espejo(O(54,113.500,4.300,G('#ffffff','#b9c0da','r')))],['Un aro',()=>aro(146)]];

  /* ---------- Gorros: [nombre, tapa el pelo de arriba, dibujo(color)] ---------- */
  const luz=(d,w=4,o=.28)=>L(d,'#fff',w,`opacity="${o}"`),som=(d,w=2.200,o=.28)=>L(d,'#0d0716',w,`opacity="${o}"`),T=c=>G(claro(c,.14),osc(c,.28)),CU=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})" fill="#fff">${CORONA}</g>`;
  const COPA='M50 62C44 24 72 13 100 13C128 13 156 24 150 62z',puno=(c,y=49)=>`<rect x="46.500" y="${y}" width="107" height="20" rx="9" fill="${T(c)}"/>`+som(rango(11).map(i=>`M${55+i*9} ${y+5}V${y+15}`).join(''),2.200,.2)+luz(`M54 ${y+3.500}H120`,2,.3);
  const ala=(d,c)=>R(d,G(claro(c,.1),osc(c,.35)));
  const GOR=[['Nada',0,nada],
    ['Gorro de lana',1,c=>R(COPA,T(c))+som('M68 22C60 32 58 42 58 50M84 15C79 28 78 40 78 50M100 13V50M116 15C121 28 122 40 122 50M132 22C140 32 142 42 142 50',2,.2)+luz('M62 38C66 28 74 22 84 20',5,.22)+puno(osc(c,.12))],
    ['Gorro con pompón',1,c=>R('M50 62C46 30 72 21 100 21C128 21 154 30 150 62z',T(c))+L('M57 41L66 34L75 41L84 34L93 41L102 34L111 41L120 34L129 41L138 34L144 39','#fff',3.200,'opacity=".85"')+R('M'+arco(12,12,12,18,0,1.840)[0].join(' ')+ondas(arco(12,12,12,18,0,1.840),4)+'z',G('#ffffff','#c5cbe4'))+puno('#eef1fb')],
    ['Gorra',1,c=>R('M51 62C46 24 73 14 100 14C127 14 154 24 149 62z',T(c))+som('M100 15V48M77 18C70 28 67 38 67 50M123 18C130 28 133 38 133 50',1.800,.22)+luz('M61 42C64 31 71 24 80 21',5,.24)+O(100,14,3.500,osc(c,.3))+`<g opacity=".95">${CU(100,42,.85)}</g>`+ala('M51 56C74 47 126 47 149 56C154 64 149 72 140 74C114 79 86 79 60 74C51 72 46 64 51 56z',osc(c,.18))+som('M50 57C74 47 126 47 150 57',2,.3)+luz('M60 66C82 70 108 70 126 68',2.600,.3)],
    ['Gorra hacia atrás',1,c=>R('M50 66C45 24 73 14 100 14C127 14 155 24 150 66C124 54 76 54 50 66z',T(c))+som('M100 15V34M77 18C70 28 66 42 65 56M123 18C130 28 134 42 135 56',1.800,.22)+luz('M60 44C63 32 70 25 79 22',5,.24)+R('M80 56C82 36 118 36 120 56C108 53 92 53 80 56z',osc(c,.72))+L('M79 56C92 52 108 52 121 56',osc(c,.25),5)+O(100,14,3.500,osc(c,.3))+som('M52 65C78 54 122 54 148 65',2.500,.3)],
    ['Boina',1,c=>R('M49 56C30 46 42 22 84 15C128 8 168 24 162 46C158 62 128 60 100 59C80 59 62 62 49 56z',T(c))+L('M102 14L107 7',osc(c,.25),4)+luz('M58 36C66 28 78 23 92 21',5,.24)+ala('M53 55C78 62 122 62 148 54C150 58 149 63 147 66C120 57 80 57 53 66C51 63 51 58 53 55z',osc(c,.35))],
    ['Chistera',1,c=>R('M64 58L60 17C78 11 122 11 140 17L136 58z',G('#4a4460','#1a1526'))+luz('M70 22L73 44',5,.16)+R('M62.500 41C82 46 118 46 137.500 41L136 56C118 60 82 60 64 56z',T(c))+ala('M36 56C60 48 140 48 164 56C168 64 158 70 148 69C118 61 82 61 52 69C42 70 32 64 36 56z','#322c44')+luz('M50 57C76 51 116 51 138 54',2.200,.25)],
    ['Vaquero',1,c=>R('M60 56C60 26 68 14 82 14C91 14 95 21 100 21C105 21 109 14 118 14C132 14 140 26 140 56z',T(c))+som('M100 22C98 30 98 36 99 42M80 17C76 26 76 34 78 40M120 17C124 26 124 34 122 40',2.400,.22)+R('M60 44C82 51 118 51 140 44V57C118 62 82 62 60 57z',osc(c,.6))+`<rect x="94" y="48" width="12" height="9" rx="2" fill="${ORO}"/>`+ala('M20 42C32 56 66 53 100 53C134 53 168 56 180 42C184 62 158 72 142 71C116 63 84 63 58 71C42 72 16 62 20 42z',c)+luz('M28 54C48 62 74 58 100 58',2.400,.25)],
    ['De paja',1,()=>R('M59 56C58 24 70 17 100 17C130 17 142 24 141 56z',G('#f7dc92','#d49f45'))+som('M62 30C84 25 116 25 138 30M60 38C84 33 116 33 140 38',1.800,.16)+R('M59 42C82 48 118 48 141 42V57C118 62 82 62 59 57z','#c93a4b')+ala('M24 56C52 46 148 46 176 56C184 66 166 75 148 71C118 62 82 62 52 71C34 75 16 66 24 56z','#eec065')+som('M34 62C66 52 134 52 166 62',1.800,.18)],
    ['Bandana',1,c=>R('M146 60L172 50C170 58 170 62 174 70L150 68z',osc(c,.25))+R('M50 66C44 32 70 23 100 23C130 23 156 32 150 66C122 52 78 52 50 66z',T(c))+[[66,42],[82,33],[100,39],[118,33],[134,42],[74,50],[92,47],[110,47],[126,50]].map(([x,y])=>R(`M${x} ${y-3.500}L${x+3} ${y}L${x} ${y+3.500}L${x-3} ${y}z`,'#fff','opacity=".8"')).join('')+som('M52 64C78 52 122 52 148 64',2.500,.25)+O(150,63,5.500,osc(c,.12))],
    ['Cinta',0,c=>R('M52 64C76 48 124 48 148 64L149 77C124 61 76 61 51 77z',T(c))+luz('M62 62C82 53 112 53 128 57',2.200,.35)],
    ['Corona',0,()=>R('M58 60L48 25C56 31 65 36 73 38C83 30 92 21 100 11C108 21 117 30 127 38C135 36 144 31 152 25L142 60C118 50 82 50 58 60z',G('#ffe08a','#d98e1c'),'stroke="#a8650c" stroke-width="1.500" stroke-linejoin="round"')+R('M55.500 50C80 40 120 40 144.500 50L142 61C118 51 82 51 58 61z',G('#ffd56b','#c67c14'))+O(48,25,4.500,G('#ffd0ea','#e0348a','r'))+O(100,11,5,G('#c9f2ff','#1e9ad8','r'))+O(152,25,4.500,G('#ffd0ea','#e0348a','r'))+E(100,48,5,4.300,G('#ff9db0','#d01f3f','r'))+E(76,50,3.600,3.200,G('#c9f2ff','#1e9ad8','r'))+E(124,50,3.600,3.200,G('#c9f2ff','#1e9ad8','r'))+luz('M66 52L60 38',2.500,.5)],
    ['Auriculares',0,c=>L('M52 96C38 4 162 4 148 96','#201a2c',10)+L('M50 88C40 10 160 10 150 88',claro('#201a2c',.22),2.500)+espejo(`<rect x="37" y="80" width="23" height="42" rx="11" fill="${T(c)}"/><rect x="54" y="84" width="8" height="34" rx="4" fill="#201a2c"/>`+luz('M43 92V104',3,.4))],
    ['Lazo',0,c=>R('M134 38C118 18 104 24 107 38C104 52 118 58 134 40z',T(c))+R('M134 38C150 18 166 24 163 38C166 52 150 58 134 40z',T(osc(c,.1)))+som('M114 36C120 37 126 38 130 39M156 36C150 37 144 38 139 39',2.200,.3)+`<rect x="127" y="31" width="15" height="17" rx="6" fill="${osc(c,.2)}"/>`+luz('M112 30C115 27 119 27 123 30',2.400,.4)]];

  /* ---------- Ropa: [nombre, dibujo(color, piel, sombra)] ---------- */
  const BUS='M4 200C10 172 42 166 71 153C78 169 122 169 129 153C158 166 190 172 196 200z',cuello=(c,w=5)=>L('M71 154C78 170 122 170 129 154',c,w),pliegue=som('M46 182C50 176 52 174 58 171M154 182C150 176 148 174 142 171',2.200,.18);
  const ROP=[['Camiseta',c=>R(BUS,T(c))+pliegue+cuello(osc(c,.28))],['Rayas',c=>R(BUS,T('#f1f3fb'))+L('M34 170C70 184 130 184 166 170M14 182C60 198 140 198 186 182',c,6)+cuello(c)],
    ['Sudadera',c=>R(BUS,T(c))+R('M66 158C60 146 66 142 72 146C78 166 122 166 128 146C134 142 140 146 134 158C126 180 110 180 100 180C90 180 74 180 66 158z',osc(c,.24))+R('M74 153C80 168 120 168 126 153C124 172 112 174 100 174C88 174 76 172 74 153z',osc(c,.5))+L('M88 174V192M112 174V192','#fff',3)],
    ['Camisa',c=>R(BUS,T(c))+som('M100 170V200',2,.3)+R('M70 150L100 172L84 186L62 160z',claro(c,.35))+R('M130 150L100 172L116 186L138 160z',claro(c,.25))+O(100,182,2.200,'#fff')],
    ['Traje',c=>R(BUS,G('#3b3650','#1b1628'))+R('M72 153C80 168 120 168 128 153L106 200H94z','#f4f6ff')+R('M94 168H106L104 177L110 200H90L96 177z',T(c))+R('M70 150L90 200H60L52 172L64 168L56 162z','#4a4463')+R('M130 150L110 200H140L148 172L136 168L144 162z','#3f3956')],
    ['Cuello alto',c=>R(BUS,T(c))+pliegue+`<path d="M74 146C84 152 116 152 126 146L129 166C118 174 82 174 71 166z" fill="${T(claro(c,.1))}"/>`+som('M84 153V167M92 154V169M100 155V169M108 154V169M116 153V167',1.800,.2)],
    ['De tirantes',(c,P,S)=>R(BUS,G(P,S))+R('M52 200C56 184 62 172 64 156L76 153C80 178 120 178 124 153L136 156C138 172 144 184 148 200z',T(c))+L('M76 154C80 178 120 178 124 154',osc(c,.25),3)],
    ['Chaqueta de cuero',c=>R(BUS,G('#3a3444','#15111d'))+R('M73 153C80 168 120 168 127 153L112 200H88z',T(c))+R('M70 149L92 184L78 192L54 164z','#4c4559')+R('M130 149L108 184L122 192L146 164z','#413a4e')+L('M92 184L88 200M108 184L112 200','#c9cfdf',2)+luz('M36 178C42 174 48 172 54 170',2.600,.25)]];

  /* Rasgos en el orden del código */
  const N={cab:CAB,piel:PIEL,pelo:PEL,cpelo:PELO,ceja:CEJ,ojo:OJS,cojo:OJO,nar:NAR,boca:BOC,bar:BAR,det:DET,gaf:GAF,cgaf:[0,...TELA],gor:GOR,cgor:TELA,pen:PEN,ropa:ROP,crop:TELA,fon:FONDO},K=Object.keys(N);
  /* Los avatares guardados con el creador anterior (45 rasgos) se pasan a lo más parecido de ahora */
  const ANTES=45,pasa=t=>{const v=[...t].map(c=>parseInt(c,36)),q=(i,l,x=0)=>Math.max(l.indexOf(v[i]),0)||x,m=(i,l)=>parseInt(l[v[i]]||'0',36),b=v[14],g=v[15],p=v[19],a=v[17];
    return [v[0]<6?v[0]:1,v[1]<8?v[1]:1,m(3,'011123456787d9aabcdeefghhijk1mm1'),m(4,'0123456789aaabbb'.slice(0,16)),q(7,[0,1,2,3,4,5,6,8]),q(9,[0,1,2,3,4,5,6,7]),v[10]<7?v[10]:0,q(11,[0,1,2,3,4,8]),q(12,[0,1,2,3,4,5,8,9,10],v[12]===6||v[12]===7?5:0),
      b?m(14,'016784526678'):g?g===2||g===7?3:2:0,p?p<3?1:p<7?2:0:a===3?5:a>4&&a<8?3:a===1||a===2||a===4?4:v[20]===1?7:v[20]===4?6:0,v[21]<7?v[21]:0,v[22],m(23,'0123433567789abb0000000000c0000ad0'),v[24],v[25]===5?3:v[25]===2||v[25]===3?2:v[25]===1||v[25]===4?1:0,m(26,'01234560007'),v[27],v[28]].map(x=>x.toString(36)).join('')};
  const FORMA=new RegExp(`^[0-9a-z]{${K.length}}$|^[0-9a-z]{${ANTES}}$`),vale=t=>typeof t==='string'&&FORMA.test(t);
  const abre=t=>{let s=String(t||'');const o={};if(s.length===ANTES&&vale(s))s=pasa(s);K.forEach((k,i)=>{const v=parseInt(s[i]||'0',36);o[k]=v>=0?v%N[k].length:0});return o},cierra=o=>K.map(k=>(o[k]||0).toString(36)).join('');
  function dibuja(t){
    prepara();const o=typeof t==='string'?abre(t):t,P=PIEL[o.piel],S=mezcla(P,'#8a2f2f',.34),oc=mezcla(P,'#3a1020',.55),H=PELO[o.cpelo],c={H,g:G(claro(H,.16),osc(H,.2)),gb:G(H,osc(H,.25)),s:osc(H,.45),l:claro(H,.38)},pel=PEL[o.pelo],gor=GOR[o.gor],det=DET[o.det],F=FONDO[o.fon],h=o.cab,labio=mezcla(P,'#c8324e',.58);
    const ta=t=>gor[1]&&t?`<g clip-path="url(#avg)">${t}</g>`:t,del=ta(pel[3](c)),cj=mezcla(o.pelo?H:PELO[o.cpelo],'#1a0f16',.28),gf=GAF[o.gaf][1](o.cgaf?TELA[o.cgaf-1]:0),go=gor[2](TELA[o.cgor]),
      sombra=(t,dy,q)=>t?`<g transform="translate(1.500 ${dy})" opacity="${q}">${t}</g>`:'',ojos=[-1,1].map(l=>`<g transform="translate(${100+l*20} 98)${l<0?' scale(-1 1)':''}">${det[2]()}</g>`+unOjo(o.ojo,l,OJO[o.cojo],P,S)).join('');
    return `<g clip-path="url(#avr)"><rect width="200" height="200" fill="${G(mezcla(F,'#ffffff',.1),mezcla(F,'#120a2a',.5))}"/>`+O(100,88,80,'#fff','opacity=".07"')+ta(pel[1](c))+
      R('M80 126H120V156C120 172 80 172 80 156z',G(mezcla(P,S,.75),mezcla(P,S,.25)))+ROP[o.ropa][1](TELA[o.crop],P,S)+ta(pel[2](c))+
      espejo(E(54,101,8.500,13.500,G(P,mezcla(P,S,.6)))+L('M50 95C55 93 58 99 55 103C53 105 55 108 56 109',S,2.200,'opacity=".8"'))+
      R(CAB[h][1],G(mezcla(P,'#ffffff',.12),mezcla(P,S,.22),'d'))+dentro(h,R('M128 40C142 64 138 112 104 150H160V40z',S,'opacity=".2"')+espejo(E(69,115,10,7,'#f0566a','opacity=".13"'))+(del?sombra(del,6,.3):'')+(go?sombra(go,6,.25):'')+det[1](oc))+
      BAR[o.bar][1](c,h,P,S)+ojos+[-1,1].map(l=>`<g transform="translate(${100+l*20} ${o.ojo===2?78:80.500})${l<0?' scale(-1 1)':''}">${R(CEJ[o.ceja][1],cj)}</g>`).join('')+NAR[o.nar][1](S,oc)+BOC[o.boca][1](mezcla(P,'#5a1226',.72),labio,S)+del+(gor[0]==='Auriculares'?'':PEN[o.pen][1]())+(gf?dentro(h,sombra(gf,4,.16))+gf:'')+go+'</g>'}
  /* Encuadre único: la cara queda en el centro del círculo y caben todos los gorros */
  const VB='13 5 174 174',svg=t=>`<svg viewBox="${VB}" aria-hidden="true">${dibuja(t)}</svg>`;
  /* El mismo avatar sale muchas veces: se dibuja una vez y las demás se reutiliza */
  const HECHOS=new Set(),mini=t=>{t=cierra(abre(t));if(!HECHOS.has(t)){HECHOS.add(t);const d=dibuja(t);defs().insertAdjacentHTML('beforeend',`<symbol id="av${t}" viewBox="0 0 200 200">${d}</symbol>`)}return `<svg viewBox="${VB}" aria-hidden="true"><use href="#av${t}" width="200" height="200"/></svg>`};
  /* Cara al azar que quede bien: d() devuelve un número entre 0 y 1; mujer: 1, hombre: 0 */
  const HOM=[0,1,1,2,2,3,3,4,4,5,6,6,7,8,8,9,11,21,22],MUJ=[9,10,11,12,12,13,14,14,15,15,16,16,17,17,18,19,20,21];
  function crea(d,mujer){
    const n=x=>Math.min(x-1,Math.floor(d()*x)),de=l=>l[n(l.length)],si=q=>d()<q;
    return cierra({cab:n(6),piel:n(8),pelo:de(mujer?MUJ:HOM),cpelo:si(.92)?n(10):10+n(2),ceja:de(mujer?[0,1,1,5]:[0,0,2,3,6,7]),ojo:de(mujer?[0,1,1,1,2,4,6]:[0,0,0,2,3,4,6]),cojo:n(7),nar:n(6),boca:de(mujer?[0,1,2,4,5,5]:[0,0,1,2,3,4]),bar:!mujer&&si(.5)?1+n(8):0,det:si(.3)?de(mujer?[1,2,3,4,5]:[1,1,2,7]):0,gaf:si(.3)?1+n(6):0,cgaf:si(.4)?1+n(12):0,gor:si(.3)?1+n(13):0,cgor:n(12),pen:si(mujer?.5:.08)?mujer?1+n(2):3:0,ropa:n(8),crop:n(12),fon:n(12)})}
  const azaroso=()=>crea(Math.random,azar(2));
  /* La cara de la CPU sale de su nombre: es la misma en todas las pantallas */
  const deNombre=nom=>{let a=2166136261;for(const c of String(nom))a=Math.imul(a^c.codePointAt(0),16777619)>>>0;const d=()=>{a=a+0x6D2B79F5>>>0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296};return crea(d,NOMBRES[1].includes(nom)?1:NOMBRES[0].includes(nom)?0:d()<.5?1:0)};
  const mio=()=>{let a=lee('ava','');const b=vale(a)?cierra(abre(a)):azaroso();if(a!==b)guarda('ava',b);return b};
  const de=(av,nom)=>vale(av)?av:deNombre(nom);
  /* Círculo con la cara y el color de esa persona alrededor */
  const cara=(av,nom,col='')=>`<i class="ava"${col?` style="--c:${col}"`:''}>${mini(de(av,nom))}</i>`;

  /* ---------- Creador ---------- */
  /* Pestañas: [nombre, rasgo, colores] */
  const PES=[['Cara','cab',['piel']],['Pelo','pelo',['cpelo']],['Cejas','ceja'],['Ojos','ojo',['cojo']],['Nariz','nar'],['Boca','boca'],['Barba','bar'],['Detalles','det'],['Gafas','gaf',['cgaf']],['Gorros','gor',['cgor']],['Pendientes','pen'],['Ropa','ropa',['crop','fon']]],MUE={piel:'Tono de piel',cpelo:'Color',cojo:'Color',cgaf:'Color',cgor:'Color',crop:'Color',fon:'Fondo'},SIN={cgaf:'Original'};
  let pest=1;
  /* op: {av, nom, nomFijo, fin(av, nom)} */
  function edita(op){
    let o=abre(op.av||mio()),nom=op.nom||'';
    const dl=$('#dlg'),cierre=()=>{dl.classList.remove('ave');dl.removeEventListener('close',cierre)};
    dl.innerHTML=`<div class="ave-v"><div class="ave-g" id="ave-g"></div>${op.sinNombre?'':`<input id="ave-n" maxlength="14" value="${esc(nom)}" placeholder="Tu nombre" aria-label="Tu nombre">`}<button class="bt" id="ave-z">Al azar</button></div>
      <div class="ave-o"><div class="ave-p" role="tablist">${PES.map((x,i)=>`<button role="tab" data-ap="${i}">${x[0]}</button>`).join('')}</div><div class="ave-c" id="ave-c"></div><div class="ave-l" id="ave-l"></div></div>
      <div class="ave-b"><button class="bt" id="ave-x">Cancelar</button><button class="bt pri" id="ave-s">${op.bot||'Guardar'}</button></div>`;
    dl.classList.add('ave');dl.addEventListener('close',cierre);
    const grande=()=>$('#ave-g').innerHTML=svg(o),muestra=(k,v)=>{const x=N[k][v];return x===0?'linear-gradient(135deg,#6f7499 45%,#fff 46%,#fff 54%,#6f7499 55%)':x};
    const lista=()=>{const [,k,cs=[]]=PES[pest],cl=[...dl.querySelectorAll('.ave-c div')].map(e=>e.scrollLeft);
      $('#ave-c').innerHTML=cs.map(c=>`<span>${MUE[c]}</span><div>${N[c].map((x,i)=>`<button data-ac="${c}" data-v="${i}" aria-pressed="${o[c]===i}" aria-label="${x===0?SIN[c]:`${MUE[c]} ${i+1}`}" title="${x===0?SIN[c]:''}" style="background:${muestra(c,i)}"></button>`).join('')}</div>`).join('');
      dl.querySelectorAll('.ave-c div').forEach((e,i)=>e.scrollLeft=cl[i]||0);
      $('#ave-l').innerHTML=N[k].map((x,i)=>`<button data-ac="${k}" data-v="${i}" aria-pressed="${o[k]===i}">${svg({...o,...(k==='pelo'?{gor:0}:k==='ojo'||k==='ceja'||k==='det'?{gaf:0}:k==='pen'?{gor:0}:{}),[k]:i})}<span>${x[0]}</span></button>`).join('');
      dl.querySelectorAll('[data-ap]').forEach((b,i)=>{b.setAttribute('aria-selected',i===pest)})};
    dl.onclick=e=>{const b=e.target.closest('button');if(!b||!dl.classList.contains('ave'))return;
      if(b.dataset.ap){pest=+b.dataset.ap;lista();$('#ave-l').scrollTop=0;b.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'})}
      else if(b.dataset.ac){const s=$('#ave-l').scrollTop,k=b.dataset.ac,v=+b.dataset.v;o[k]=v;grande();
        if(k===PES[pest][1])dl.querySelectorAll('#ave-l button').forEach((x,i)=>x.setAttribute('aria-pressed',i===v));else{lista();$('#ave-l').scrollTop=s;dl.querySelector(`[data-ac=${k}][data-v="${v}"]`)?.focus({preventScroll:true})}}
      else if(b.id==='ave-z'){o=abre(azaroso());grande();lista()}
      else if(b.id==='ave-x')dl.close();
      else if(b.id==='ave-s'){const n=$('#ave-n')?$('#ave-n').value.trim():nom,a=cierra(o);dl.close();op.fin(a,n)}};
    grande();lista();if(!dl.open)dl.showModal();($('#ave-n')&&!nom?$('#ave-n'):$('#ave-s')).focus({preventScroll:true});dl.querySelector('[aria-selected=true]').scrollIntoView({block:'nearest',inline:'center'})}
  /* Editar el avatar propio: se guarda y, si hay sala, lo ven los demás */
  const LAP='<svg class="avl" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19l1-4L16 5l3 3L9 18z" fill="#fff"/></svg>';
  const mia=(luego)=>edita({av:mio(),nom:lee('nom',''),sinNombre:!!RED.rol,fin:(a,n)=>{guarda('ava',a);if(!RED.rol)guarda('nom',n);else avaCambia(a);if(luego)luego()}});
  const boton=(nom='',av=mio(),at='data-ava')=>`<button type="button" class="avb" ${at} aria-label="Personalizar avatar"><i class="ava">${mini(av)}</i>${LAP}${nom?`<b>${esc(nom)}</b>`:''}</button>`;
  /* tras guardar, se actualiza lo que haya en pantalla sin redibujarla */
  const pulsa=()=>mia(()=>{app.querySelectorAll('[data-ava] .ava').forEach(e=>e.innerHTML=mini(mio()));const b=app.querySelector('[data-ava] b'),n=$('#nom');if(b)b.textContent=lee('nom','')||'Tu avatar';if(n)n.value=lee('nom','')});
  return {N,K,abre,cierra,vale,svg,mini,mio,de,cara,deNombre,azaroso,edita,mia,boton,pulsa,total:()=>K.reduce((a,k)=>a*BigInt(N[k].length),1n)};
})();
