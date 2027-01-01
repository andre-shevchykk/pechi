/* Барбекю 3D: показ порядовки з model.js. Вигляд, кнопки й кроки ті самі, що в «Грубка 3D». */
(()=>{
const {build,count,weak,H}=BBQ,$=s=>document.getElementById(s),VIDEO='https://www.youtube.com/watch?v=SLzWSuq5HEY&t=';
const DEF={stove:'left',n:5,d:5,oh:7,niche:9,ch:22,cs:0,lin:'vid',done:false},o={...DEF},LIM={n:[4,7],d:[4,6],oh:[6,9],niche:[8,11],ch:[10,40],cs:[-130,130]},OPT={stove:['left','right','none'],lin:['vid','fire']};
try{const s=JSON.parse(localStorage.getItem('bbq3')||'{}');for(const k in o)if(typeof s[k]===typeof o[k]&&(!LIM[k]||s[k]>=LIM[k][0]&&s[k]<=LIM[k][1])&&(!OPT[k]||OPT[k].includes(s[k])))o[k]=s[k]}catch{}
const keep=()=>{try{localStorage.setItem('bbq3',JSON.stringify(o))}catch{}};
addEventListener('pagehide',keep);document.addEventListener('visibilitychange',keep);
let m=build(o),row=m.rows.length,cut=false,smoke=false,heat=false,showWeak=false,timer=0,tab='pick',q=0;
const cm=v=>String(Math.round(v/10)),mt=v=>(v/1000).toFixed(1).replace('.',',')+' м';

/* ---------- 3D ---------- */
const box=$('view'),scene=new THREE.Scene();scene.background=new THREE.Color('#f4efea');
const cam=new THREE.PerspectiveCamera(35,1,10,40000);
const ren=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});ren.setPixelRatio(Math.min(devicePixelRatio,2));box.prepend(ren.domElement);
const ctl=new OrbitControls(cam,ren.domElement);ctl.enablePan=false;ctl.minDistance=900;ctl.maxDistance=16000;ctl.maxPolarAngle=Math.PI*.52;
scene.add(new THREE.HemisphereLight('#ffffff','#8a7a6c',2.1));
const sun=new THREE.DirectionalLight('#fff3e0',1.6);sun.position.set(-1800,3000,2600);scene.add(sun);
const floor=new THREE.Mesh(new THREE.BoxGeometry(3000,20,2100),new THREE.MeshLambertMaterial({color:'#d9cfc4'}));floor.position.y=-11;scene.add(floor);
const group=new THREE.Group();scene.add(group);
const edgeMat=new THREE.LineBasicMaterial({color:'#4a2a1a',transparent:true,opacity:.5});
const mats={},mat=(c,op)=>mats[c+op]||(mats[c+op]=new THREE.MeshLambertMaterial({color:c,transparent:!!op,opacity:op||1,depthWrite:!op}));
const CLIP=190; // розріз: знімаємо перед, видно топку, канал плити й комин
const P=(x,y,z)=>new THREE.Vector3(x-m.W/2,z,m.D/2-y);
const shade=c=>'#'+new THREE.Color(c).multiplyScalar(.5).getHexString(); // у розрізі те, що далі, темніше
function cube(x,y,z,dx,dy,dz,color,op,solid){
  const ghost=smoke&&!cut&&!solid;if(ghost)op=.13;
  const far=cut&&!heat&&!solid&&y>=CLIP+60;
  if(cut){if(y+dy<=CLIP+1)return;if(y<CLIP){dy-=CLIP-y;y=CLIP}}
  const g=new THREE.BoxGeometry(dx,dz,dy),k=new THREE.Mesh(g,mat(far?shade(color):color,op));k.position.copy(P(x+dx/2,y+dy/2,z+dz/2));
  if(!ghost)k.add(new THREE.LineSegments(new THREE.EdgesGeometry(g),edgeMat));group.add(k);
}
const FIRE=['#d9b36c','#cfa75f','#e2c07f'],RED=['#b5482c','#a8402a','#bf5636'],DK='#333336',LT='#c9c9c9';
function iron(i){
  if(i.n==='door2'){const w=i.x1-i.x0,h=i.z1-i.z0;cube(i.x0-10,-10,i.z0-4,w+20,10,h+8,DK);
    const door=(z0,z1)=>{cube(i.x0+8,-24,z0,w-16,14,z1-z0,'#48484c');cube(i.x0+40,-32,z0+18,w-80,8,z1-z0-36,DK);cube(i.x1-44,-46,(z0+z1)/2-30,14,14,60,LT)};door(i.z0+8,i.z0+h*.33);door(i.z0+h*.37,i.z1-8)}
  else if(i.n==='grate')for(let y=i.y0;y<i.y1;y+=32)cube(i.x0,y,i.z0,i.x1-i.x0,16,i.z1-i.z0,DK);
  else if(i.n==='plate'){cube(i.x0,i.y0,i.z0,i.x1-i.x0,i.y1-i.y0,i.z1-i.z0,DK);
    for(const y of [.3,.68]){if(cut&&y*m.D<CLIP+100)continue;const g=new THREE.CylinderGeometry(105,105,6,36),k=new THREE.Mesh(g,mat('#55555a',smoke&&!cut?.2:0));k.position.copy(P((i.x0+i.x1)/2,y*m.D,i.z1+3));k.add(new THREE.LineSegments(new THREE.EdgesGeometry(g),edgeMat));group.add(k)}}
  else if(i.n==='damper'){cube(i.x0,i.y0+60,i.z0,i.x1-i.x0,i.y1-i.y0-60,i.z1-i.z0,DK);cube((i.x0+i.x1)/2-45,i.y0,i.z0,90,60,i.z1-i.z0,LT)}
  else cube(i.x0,i.y0,i.z0,i.x1-i.x0,i.y1-i.y0,i.z1-i.z0,DK);
}
/* теплова картинка: 0 холодно, 1 найгарячіше. Оцінка за відстанню до вогню й диму, а не вимір */
const PAL=[[24,60,190],[30,170,220],[90,200,90],[255,205,40],[222,30,24]];
const pal=t=>{t=Math.max(0,Math.min(.999,t))*4;const i=t|0,f=t-i;return '#'+PAL[i].map((v,k)=>Math.round(v+(PAL[i+1][k]-v)*f).toString(16).padStart(2,'0')).join('')};
function sources(){
  const z=r=>(r-1)*H,x=(a,b)=>{const p=m.mx(a),q=m.mx(b);return [Math.min(p,q),Math.max(p,q)]},S=[];
  S.push([...x(m.l0,m.r0),0,m.bi,z(m.op0),z(m.k0+1),.86],[...x(m.fl,m.fr),130,390,z(m.k0+1),z(m.k0+6),.72],[...x(m.fl,m.fr),120,260,z(m.k0+6),m.top,.45]);
  if(m.st){const t=m.nr+2;S.push([130,380,130,510,z(t-3),z(t+1),.98],[130,510,390,640,z(t-1),z(t+1),.95],[650,770,130,770,z(t-1),z(m.k0+3),.66]);for(const s of S.slice(3))[s[0],s[1]]=x(s[0],s[1])}
  return S}
function warm(b,S){let t=.05;const d=(a0,a1,b0,b1)=>Math.max(0,a0-b1,b0-a1);for(const s of S){const l=Math.hypot(d(b.x,b.x+b.dx,s[0],s[1]),d(b.y,b.y+b.dy,s[2],s[3]),d(b.z,b.z+b.dz,s[4],s[5]));t=Math.max(t,s[6]-Math.max(0,l-12)*.0034)}return t}
let puffs=[];
function draw3d(){
  for(const k of [...group.children]){k.traverse(c=>{if(c.isSprite){c.material.map.dispose();c.material.dispose()}else if(c.geometry)c.geometry.dispose()});group.remove(k)}
  puffs=[];const S=heat&&sources();
  m.rows.slice(0,row).forEach((R,ri)=>{
    const now=ri===row-1&&row<m.rows.length;
    R.b.forEach((b,i)=>cube(b.x,b.y,b.z,b.dx,b.dy,H-2,heat?pal(warm(b,S)):b.fill?(now?'#cdbfae':'#a8998a'):now?(b.fire?'#ffd978':'#ef6a3f'):(b.fire?FIRE:RED)[(i*7+ri*2)%3]));
    R.iron.forEach(i=>{if(i.n!=='door2')return iron(i);if(row===m.rows.length||row>=R.r)iron(i)});
  });
  if(showWeak)for(const w of weak(m)){if(w.r>row)continue;const s=w.ax==='x'?[w.pos-12,w.at?w.ex:w.ex-14,24,14]:[w.at?w.ex:w.ex-14,w.pos-12,14,24];cube(s[0],s[1],w.z-160,s[2],s[3],232,'#ff1e00')}
  if(smoke)drawSmoke();
}
function drawSmoke(){
  const z=r=>(r-1)*H,X=m.mx,mid=(m.l0+m.r0)/2,fx=(m.fl+m.fr)/2,end=[P(X(fx),190,z(m.k0+8)),P(X(fx),190,m.top),P(X(fx),190,m.top+450)];
  const line=(pts,n)=>{const c=new THREE.CatmullRomCurve3(pts,false,'catmullrom',.25);group.add(new THREE.Mesh(new THREE.TubeGeometry(c,160,13,8),new THREE.MeshBasicMaterial({color:'#5b9be0',transparent:true,opacity:.55})));
    for(let i=0;i<n;i++){const p=new THREE.Mesh(new THREE.SphereGeometry(36,12,10),new THREE.MeshBasicMaterial());p.userData={t:i/n,c};group.add(p);puffs.push(p)}};
  for(const s of [-1,1])line([P(X(mid+s*170),330,m.floorZ+70),P(X(mid+s*190),330,z(m.op0+4)),P(X(mid+s*120),300,z(m.k0+1)),P(X(fx+s*60),250,z(m.k0+4)),...end],14);
  const T=(t,x,y,h,s)=>tag(t,P(X(x),y,h),s);
  T('400–700°',mid+170,200,m.floorZ+190);T('200–400°',fx,200,z(m.k0+4));T('100–250°',fx,190,m.top-260);
  if(m.st){const t=m.nr+2,y=Math.min(515,m.bi-60);
    line([P(X(255),260,z(t-2)),P(X(255),330,z(t)+20),P(X(450),y,z(t)+30),P(X(600),y,z(t)+10),P(X(710),y,z(t+1)),P(X(710),y,z(m.k0)),P(X(740),y,z(m.k0+2)),P(X(920),420,z(m.k0+2)+30),P(X(fx-30),270,z(m.k0+5)),...end],18);
    T('800–1000°',230,200,z(t-3)-40);T('300–500°',330,200,z(m.op0+5))}
  // сажа лягає на виступи й на дно каналу
  const heap=(x,y,z0,w,h)=>{if(cut&&y<CLIP)return;for(const [dx,dy,k] of [[0,0,1],[-.5,24,.6],[.5,-18,.55]]){const g=new THREE.SphereGeometry(1,20,10,0,Math.PI*2,0,Math.PI/2),p=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:'#0b0a0a'}));p.scale.set(w*k,h*k,60*k+8);p.position.copy(P(X(x+dx*w),y+dy,z0));group.add(p)}};
  if(m.st){heap(710,300,z(m.nr)+H,48,70);T('сажа',560,420,z(m.nr)-60,1)}
  tint();
}
function tag(t,p,s){
  const c=document.createElement('canvas');c.width=320;c.height=84;const g=c.getContext('2d');g.fillStyle='#1d1a18';g.beginPath();g.roundRect(0,0,320,84,20);g.fill();g.fillStyle=s?'#fff':'#ffd978';g.font='700 48px system-ui,sans-serif';g.textAlign='center';g.fillText(t,160,59);
  const x=new THREE.CanvasTexture(c);x.colorSpace=THREE.SRGBColorSpace;const k=new THREE.Sprite(new THREE.SpriteMaterial({map:x,depthTest:false,toneMapped:false}));s?k.scale.set(620,163,1):k.scale.set(860,226,1);k.position.copy(p);k.renderOrder=9;group.add(k);
}
const tint=()=>{for(const p of puffs){const u=p.userData;p.position.copy(u.c.getPointAt(u.t));p.material.color.set(u.t<.25?'#ff5a14':u.t<.5?'#e08a4a':'#66727f')}};
let last=performance.now();
ren.setAnimationLoop(now=>{const dt=Math.min(.05,(now-last)/1000);last=now;for(const p of puffs){const u=p.userData;u.t=(u.t+dt*.07)%1}tint();ctl.update();ren.render(scene,cam)});
function view(){
  const h=tab==='rows'?Math.max(900,row*H+350):m.top+(smoke?550:150),a=cam.aspect,d=Math.max(h*1.72,(m.W+500)/a*1.62),s=o.stove==='right'?1:-1;
  ctl.target.set(0,h*.47,0);tab==='rows'?cam.position.set(s*d*.38,h*.47+d*.5,d*.8):cut||smoke?cam.position.set(s*d*.2,h*.5+d*.1,d*.97):cam.position.set(s*d*.42,h*.5+d*.16,d*.88);ctl.update();
}
const fit=()=>{const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;ren.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()};
new ResizeObserver(fit).observe(box);

/* ---------- план ряду: перед унизу, як стоїш перед барбекю ---------- */
function plan(){
  const R=m.rows[row-1],Y=(y,dy)=>m.D-y-dy,top=row>m.k0+8;let s=`<svg viewBox="-20 -20 ${m.W+40} ${m.D+80}" role="img" aria-label="План ряду ${row}">`;
  if(!top)s+=`<rect width="${m.W}" height="${m.D}" fill="#efe8e1"/>`;
  for(const b of R.b){const y=Y(b.y,b.dy);s+=`<rect x="${b.x}" y="${y}" width="${b.dx}" height="${b.dy}" rx="4" fill="${b.fill?'#b9ab9c':b.fire?'#d9b36c':'#c0563a'}" stroke="#3a2015" stroke-width="3"/>`;
    if(b.cut&&!b.fill){const v=b.dx<b.dy&&b.dx<100,cx=b.x+b.dx/2,cy=y+b.dy/2,l=b.half?'½':b.thin?cm(Math.min(b.dx,b.dy)):cm(b.len);s+=`<text x="${cx}" y="${cy+20}" font-size="${b.thin?50:62}" text-anchor="middle" fill="${b.fire?'#1d1a18':'#fff'}" font-family="system-ui,sans-serif"${v?` transform="rotate(-90 ${cx} ${cy})"`:''}>${l}</text>`}}
  for(const i of R.iron){const x=i.x0,w=i.x1-i.x0,y=i.y1==null?0:Y(i.y0,i.y1-i.y0),h=i.y1-i.y0;
    if(i.n==='grate')for(let k=0;k<h;k+=32)s+=`<rect x="${x}" y="${y+k}" width="${w}" height="16" fill="#77797d"/>`;
    else if(i.n==='angle')s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#111" stroke-width="6" stroke-dasharray="18 11"/>`;
    else if(i.n==='rod')s+=`<rect x="${x}" y="${y}" width="${w}" height="14" fill="#111"/>`;
    else if(i.n==='damper')s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#333" opacity=".6"/>`}
  if(m.st&&row>m.nr-4&&row<=m.nr+2){const a=Math.min(m.mx(130),m.mx(380));s+=`<rect x="${a}" y="${m.D-26}" width="250" height="40" fill="#333"/>`}
  for(const [a,b,c,d] of R.wire)s+=`<path d="M${a} ${m.D-b}L${c} ${m.D-d}" stroke="#e9edf0" stroke-width="11"/><path d="M${a} ${m.D-b}L${c} ${m.D-d}" stroke="#6d747b" stroke-width="6"/>`;
  s+=`<text x="${m.W/2}" y="${m.D+58}" font-size="62" text-anchor="middle" fill="#6b625c" font-family="system-ui,sans-serif">перед</text>`;
  $('plan').innerHTML=s+'</svg>';
  const L=R.b.filter(b=>!b.fill),hf=L.filter(b=>b.half).length,ct=L.filter(b=>b.cut&&!b.half).length;
  $('rowN').textContent=`Ряд ${row} з ${m.rows.length}`;$('kind').textContent=R.kind;
  $('todo').innerHTML=R.todo.map(t=>`<li>${t}</li>`).join('');
  $('rowInfo').textContent=`Цілих ${L.length-hf-ct}, половинок ${hf}${ct?`, різаних ${ct}`:''}. Висота ${cm(R.z+H)} см.`;
  $('vid').href=VIDEO+R.vid+'s';$('vid').textContent=`▶ Відео (${Math.floor(R.vid/60)}:${String(R.vid%60).padStart(2,'0')})`;
}

/* ---------- матеріали ---------- */
let list=[],n=null;
const ICO={stack:['','<path d="M2 25h13v6H2zM17 25h13v6H17zM9.5 17h13v6h-13z"/>'],bag:['Мертель','<path d="M6 7c4 2 16 2 20 0l1.5 21c-5 2-18 2-23 0zM6 7L4 3M26 7l2-4M6 7c4-2 16-2 20 0"/>'],
  kg:['','<path d="M3 27h26v4H3zM6 27l3-16h14l3 16M7 11h18V7H7z"/><circle cx="16" cy="19" r="5"/><path d="M16 19l2.5-3"/>'],
  br:['Цегла','<path d="M2 14l8-6h20l-8 6zM2 14h20v10H2zM22 14l8-6v10l-8 6"/>'],wire:['Дріт','<ellipse cx="16" cy="11" rx="12" ry="6"/><ellipse cx="16" cy="11" rx="7" ry="3"/><path d="M4 11v4c0 8 24 8 24 0v-4M4 15v4c0 8 24 8 24 0v-4"/>'],
  ang:['Кутник','<path d="M2 15v12h11v-3H5V15zM2 15l15-9h3l-15 9M20 6v8M13 27l17-10v-3H20L5 24M13 24l17-10"/>'],gr:['Рушта','<path d="M3 7h26v18H3zM9 7v18M16 7v18M23 7v18"/>'],grl:['Решітка','<path d="M2 9h28M2 23h28M6 5v22M11 5v22M16 5v22M21 5v22M26 5v22"/>'],
  dr:['Дверцята','<path d="M6 3h20v26H6zM10 7h12v12H10zM10 24h12"/>'],sh:['Шибер','<path d="M2 12h20v10H2zM22 15h8v4h-8"/>'],pl:['Плита','<path d="M2 12l6-6h22l-6 6zM2 12h22v5H2zM24 12l6-6v5l-6 6"/><ellipse cx="11" cy="9" rx="3" ry="1.3"/><ellipse cx="20" cy="9" rx="3" ry="1.3"/>'],
  arm:['Прут','<path d="M3 27L27 3M5 29L29 5M8 22l3 3M14 16l3 3M20 10l3 3"/>'],sand:['Пісок','<path d="M2 27c5-3 8-16 14-16s9 13 14 16zM12 20h1M18 18h1M17 23h1M22 24h1M9 24h1"/>']};
const ico=k=>k?`<svg class="ic" viewBox="0 0 32 33" aria-hidden="true">${ICO[k][1]}</svg>`:'',up=(v,s)=>Math.ceil(v/s-1e-9)*s,sacks=v=>v===1?'мішок':v<5?'мішки':'мішків';
function calc(){
  n=count(m);const red=up(n.red.need*1.1,10),fire=up(n.fire.need*1.1,10),cem=Math.max(1,Math.ceil((n.red.need+n.fill)/130)),mer=Math.max(1,Math.ceil(n.fire.need*7/350));
  // кутник рахуємо з моделі й додаємо на рамку плити; дріт: кільце + 40 см
  let ang=0,rod=0,wire=0;for(const R of m.rows){for(const i of R.iron){if(i.n==='angle')ang+=Math.max(i.x1-i.x0,i.y1-i.y0);if(i.n==='rod')rod+=200}for(const [a,b,c,d] of R.wire)wire+=(Math.hypot(c-a,d-b)*2+400)/1000}
  const A=Math.ceil(ang*1.05/1000);n.iron=ang;
  list=[['Цегла',1],['Цегла червона',red,'шт'],['Цегла вогнетривка',fire,'шт'],['Розчин',1],['Цемент М500',cem,sacks(cem)],['Пісок',cem*120,'кг'],['Мертель',mer,sacks(mer)],['Залізо',1],['Кутник 40 мм',A,'м'],['Прут 10 мм під решітку',Math.ceil(rod/1000),'м'],['Дріт 2 мм',up(wire,5),'м'],[`Шибер ${cm(m.fr-m.fl+50)}×${cm(350)} см`,1,'шт'],[`Решітка ${cm(m.ow-30)}×${cm(m.bi-80)} см`,1,'шт'],
    ...(m.st?[['Плита чавунна на 2 конфорки',1,'шт'],['Рамка з кутника під плиту',1,'шт'],['Дверцята високі, 25×45 см',1,'шт'],['Рушта 25×25 см',1,'шт']]:[])];
  $('kBrI').innerHTML=ico('stack');$('kMeI').innerHTML=ico('bag');$('kKgI').innerHTML=ico('kg');
  $('kBr').textContent=red+fire;$('kMe').textContent=cem;$('kKg').textContent='≈'+(n.kg/1000).toFixed(1).replace('.',',')+' т';
  $('mat').innerHTML=list.map(([a,v,u])=>!u?`<tr class="g"><td colspan="2">${a}</td></tr>`:`<tr><td>${ico(a==='Цемент М500'?'bag':Object.keys(ICO).find(k=>ICO[k][0]&&a.startsWith(ICO[k][0]))||(a.startsWith('Рамка')?'ang':''))}${a}</td><td>${v} ${u}</td></tr>`).join('');
  const hf=m.rows.reduce((t,R)=>t+R.b.filter(b=>b.half&&!b.fill).length,0),ct=m.rows.reduce((t,R)=>t+R.b.filter(b=>b.cut&&!b.half&&!b.fill).length,0);
  $('detail').textContent=`У стіни піде ${n.red.need+n.fire.need} цеглин, із них половинок ${hf}, різаних інакше ${ct}. У списку вже є запас 10%, бо цегла бʼється.${m.st?` Середину під плитою закладаємо битою цеглою, десь ${n.fill} шт, її окремо не рахуємо.`:''} Розчин за нормами тата: мішок цементу і 120 кг піску на 130 цеглин. Основи тут нема.`;mkMsg();checks();
}

/* ---------- перевірка ---------- */
function checks(){
  const w=weak(m),rows=[...new Set(w.map(x=>x.r))],flue=Math.round((m.fr-m.fl)*130/100),k=Math.round(m.fa/flue),cut4=m.rows.reduce((t,R)=>t+R.b.filter(b=>b.cut&&!b.half&&!b.fill).length,0);
  const C=[[k<=12?'ok':'no',k<=12?'Диму місця вистачає':'Топка завелика для цього комина',`Отвір комина ${flue} см², топка спереду ${Math.round(m.fa)} см², це 1 до ${k}. ${k<=12?'':'Дим може йти в обличчя. '}У татовому барбекю 1 до 10.`],
    [w.length?'ask':'ok',w.length?`Слабкі місця: ${w.length}`:'Шви перевʼязані',w.length?`Шов у трьох рядах підряд: ряди ${rows.join(', ')}. Там обовʼязково дріт.`:'Ніде шов не йде через три ряди.',w.length?'weak':''],
    ['ok','Нічого не висить',`Усередину цегла виходить не більше ніж на половину, наступний ряд її притискає. Над отворами кутники.`],
    [cut4>12?'ask':'ok',cut4?`Різати треба мало: ${cut4} цеглин`:'Різати не треба','Решта цілі й половинки.'],
    ['ask',`Вага приблизно ${n.kg} кг`,`Основа рівно під барбекю: ${cm(m.W)}×${cm(m.D)} см. Глибина приблизно 50 см: 25 см щебеню і 25 см бетону. Якщо земля мокра або глина, глибше.`],
    ...(m.st?[['ask','Де чистити канал від плити?','Сажа сяде на дно каналу між плитою й топкою. Тато має сказати, чи ставити там дверці.']]:[]),
    ...(o.lin==='vid'?[['ask','Стінки топки','У відео стінки схожі на червону цеглу, тому тут так. Якщо палити часто, вибери вогнетривку в останньому кроці.']]:[]),
    ['no','Порядовку ще не перевірив майстер','До цього за нею не класти.']];
  $('checks').innerHTML=C.map(([c,t,d,b])=>`<div class="c ${c}"><b>${c==='ok'?'✓':c==='no'?'✕':'!'}</b><div><strong>${t}</strong><span>${d}</span>${b?`<br><button id="wk">${showWeak?'Сховати':'Показати на барбекю'}</button>`:''}</div></div>`).join('');
  if($('wk'))$('wk').onclick=()=>{showWeak=!showWeak;if(showWeak){cut=smoke=heat=false;row=m.rows.length}sync();checks();if(showWeak)scrollTo(0,0)};
  const N=[['Стінка комина','12 см, ложком','12 см'],['Отвір у шибері','отвір або зрізаний ріжок','від 15×15 мм, якщо є плита'],['Висота від вогню до верху',mt(m.top-m.floorZ)+', надворі тягне добре','від 5 м, це для печей у будинку'],['Дерево біля комина','дві плити пресованої вати з фольгою, 6 см','біля даху 13 см']];
  $('norms').innerHTML=N.map(([t,a,b])=>`<div class="n"><strong>${t}</strong><div><em>Ми</em>${a}</div><div><em class="d">ДБН</em>${b}</div></div>`).join('');
}

/* ---------- вибір: одне питання на екрані ---------- */
const shots={};
function snap(over,mode){
  const key=JSON.stringify([{...o,done:0},over,mode]);if(shots[key])return shots[key];
  const K=[m,row,cut,smoke,showWeak,cam.position.clone(),ctl.target.clone(),cam.aspect,heat],s0=o.stove;
  m=build({...o,...over});o.stove=over.stove||s0;row=m.rows.length;cut=smoke=showWeak=heat=false;
  cam.aspect=.8;cam.updateProjectionMatrix();ren.setPixelRatio(1);ren.setSize(240,300);draw3d();view();
  if(mode==='box'){const z=m.floorZ+300;cam.position.set(m.mx((m.l0+m.r0)/2)-m.W/2,z+350,2500);cam.lookAt(m.mx((m.l0+m.r0)/2)-m.W/2,z,0)}else cam.lookAt(ctl.target);
  ren.render(scene,cam);const url=ren.domElement.toDataURL('image/jpeg',.8);
  o.stove=s0;[m,row,cut,smoke,showWeak]=K;heat=K[8];cam.position.copy(K[5]);ctl.target.copy(K[6]);cam.aspect=K[7];ren.setPixelRatio(Math.min(devicePixelRatio,2));fit();draw3d();ctl.update();
  return shots[key]=url;
}
const sl=(k,t,f)=>`<label class="sl">${t} <b data-b="${k}">${f()}</b><input type="range" data-s="${k}" min="${LIM[k][0]}" max="${LIM[k][1]}" value="${o[k]}"></label>`;
const F={n:()=>cm(m.ow)+' см',d:()=>cm(m.bi)+' см',oh:()=>cm(m.oh)+' см',niche:()=>cm(m.floorZ)+' см',ch:()=>mt(m.top)};
const Q=[
  {t:'Яка топка?',html:()=>sl('n','Ширина',F.n)+sl('d','Глибина',F.d)+sl('oh','Висота',F.oh)+'<p class="hint">Розміри міняються цілими цеглинами, щоб менше різати. У татовому барбекю 66×65×54 см.</p>'},
  {t:'Плита збоку?',k:'stove',mode:'all',opt:[['left','Зліва','дим іде в той самий комин','Як у відео'],['right','Справа','те саме, дзеркально'],['none','Без плити','лише мангал']]},
  {t:'На якій висоті вогонь?',html:()=>sl('niche','Від землі до топки',F.niche)+'<p class="hint">Під топкою ніша на дрова. Тато робить десь 91–95 см, тоді не треба нагинатись.'+(o.stove!=='none'?' Плита завжди на два ряди нижче.':'')+'</p>'},
  {t:'Де комин?',html:()=>`<div class="three t0">${[[-130,'◀ лівіше'],[0,'посередині'],[130,'правіше ▶']].map(([v,t])=>`<button data-cs="${v}" aria-pressed="${o.cs===v}">${t}</button>`).join('')}</div><p class="hint">Посередині дим іде найрівніше.</p>`+sl('ch','Висота від землі доверху',F.ch)+'<p class="hint">У відео приблизно 3,8 м. Вище: краща тяга.</p>'},
  {t:'Яка цегла в топці?',k:'lin',mode:'box',opt:[['vid','Лише дно','стінки червоні','Як у відео'],['fire','Дно і стінки','і перегородка біля топки плити']]},
];
function ask(){
  const c=Q[q];$('q').textContent=c.t;$('stp').textContent=`Крок ${q+1} з ${Q.length}`;$('dots').innerHTML=Q.map((_,i)=>`<i class="${i<=q?'on':''}"></i>`).join('');
  if(c.html)$('a').innerHTML=c.html();
  else $('a').innerHTML='<div class="cards">'+c.opt.map(([v,t,d,b])=>`<button class="card" data-v="${v}" aria-pressed="${o[c.k]===v}"><img alt="" src="${snap({[c.k]:v},c.mode)}">${b?`<em>${b}</em>`:''}<span>${t}</span><small>${d}</small></button>`).join('')+'</div>';
  if(q===0&&Object.keys(DEF).some(k=>k!=='done'&&o[k]!==DEF[k]))$('a').insertAdjacentHTML('beforeend','<button id="def">Повернути, як у відео</button>');
  if($('def'))$('def').onclick=()=>{Object.assign(o,DEF,{done:o.done});ch()};
  for(const b of $('a').querySelectorAll('[data-s]'))b.oninput=()=>{o[b.dataset.s]=+b.value;ch(1)};
  for(const b of $('a').querySelectorAll('[data-s]'))b.onchange=()=>ask();
  for(const b of $('a').querySelectorAll('[data-cs]'))b.onclick=()=>{o.cs=+b.dataset.cs;ch()};
  for(const b of $('a').querySelectorAll('.card'))b.onclick=()=>{o[c.k]=b.dataset.v;ch()};
  $('qb').disabled=q===0;$('qn').textContent=q===Q.length-1?'Готово ›':'Далі ›';
}
function ch(slide){m=build(o);row=m.rows.length;head();calc();show();view();if(slide)for(const b of $('a').querySelectorAll('[data-b]'))b.textContent=F[b.dataset.b]();else ask()}
$('qb').onclick=()=>{q--;ask();scrollTo(0,0)};$('qn').onclick=()=>{scrollTo(0,0);if(q<Q.length-1){q++;ask()}else{o.done=true;go2('mat')}};

/* ---------- керування ---------- */
const head=()=>{$('size').textContent=`${cm(m.W)}×${cm(m.D)} см, висота ${mt(m.top)}`};
function show(){$('row').max=m.rows.length;$('row').value=row;$('prev').disabled=row<=1;$('next').disabled=row>=m.rows.length;draw3d();plan()}
const stop=()=>{clearInterval(timer);timer=0;$('play').textContent='▶ Показати всі'};
const go=r=>{stop();row=Math.max(1,Math.min(m.rows.length,r));show();lift()};
// у рядах камера піднімається разом із кладкою, кут людина вибирає сама
function lift(){const h=Math.max(900,row*H+350),k=h*.47-ctl.target.y;ctl.target.y+=k;cam.position.y+=k;const d=Math.max(h*1.72,(m.W+500)/cam.aspect*1.62);cam.position.sub(ctl.target).setLength(d).add(ctl.target);ctl.update()}
function go2(t){stop();tab=t;$('tabs').hidden=!o.done;$('footP').hidden=t!=='pick';$('footR').hidden=t!=='rows';$('foot').hidden=t!=='pick'&&t!=='rows';for(const b of $('tabs').children){const on=b.dataset.t===t;b.setAttribute('aria-pressed',on);$('t-'+b.dataset.t).hidden=!on}
  if(t==='rows'){smoke=showWeak=cut=heat=false;row=1}else row=m.rows.length;if(t!=='chk')showWeak=false;if(t==='pick')ask();sync();checks()}
for(const b of $('tabs').children)b.onclick=()=>go2(b.dataset.t);
$('row').oninput=e=>go(+e.target.value);$('prev').onclick=()=>go(row-1);$('next').onclick=()=>go(row+1);
$('cut').onclick=()=>{cut=!cut;sync()};
$('heat').onclick=()=>{heat=!heat;if(heat){smoke=showWeak=false;stop();row=m.rows.length}sync()};
$('smoke').onclick=()=>{smoke=!smoke;heat=false;if(smoke){stop();row=m.rows.length}sync()};
ctl.addEventListener('start',()=>$('turn').hidden=true);
function sync(){$('cut').setAttribute('aria-pressed',cut);$('smoke').setAttribute('aria-pressed',smoke);$('heat').setAttribute('aria-pressed',heat);$('heatL').hidden=!heat;$('smokeN').hidden=!smoke;show();view()}
$('play').onclick=()=>{if(timer)return stop();if(row>=m.rows.length)row=0;$('play').textContent='⏸ Пауза';const step=()=>{row++;show();lift();if(row>=m.rows.length)stop()};step();timer=setInterval(step,800)};
let tt;const toast=t=>{const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),2200)};
let own=false;
function mkMsg(){if(own)return;
  $('msg').value=`Ваше барбекю: ширина ${cm(m.W)}, глибина ${cm(m.D)}, висота з комином ${mt(m.top)}\nТопка: ${cm(m.ow)}×${cm(m.bi)}, висота ${cm(m.oh)} см\nПлита: ${{left:'зліва',right:'справа',none:'без плити'}[o.stove]}\nВага: приблизно ${n.kg} кг, потрібна міцна основа\n\nМатеріали`+'\n'+list.map(([a,v,u])=>!u?`\n${a}:`:`• ${a}: ${v} ${u}`).join('\n')}
$('msg').oninput=()=>{own=true;$('msg0').hidden=false};$('msg0').onclick=()=>{own=false;$('msg0').hidden=true;mkMsg()};
$('copy').onclick=async()=>{const text=$('msg').value;if(navigator.share){try{await navigator.share({text});return}catch(e){if(e.name==='AbortError')return}}
  navigator.clipboard.writeText(text).then(()=>toast('Скопійовано. Встав у Viber.'),()=>toast('Не вдалося, скопіюй текст руками'))};
fit();head();calc();show();view();go2('pick');
})();
