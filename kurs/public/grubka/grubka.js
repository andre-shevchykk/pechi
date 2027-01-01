/* Грубка 3D: показ порядовки з model.js. Світ: Z до глядача = дверцята, X = ширина. */
(()=>{
const {build,count,weak,B,E,CY1}=Grubka,$=s=>document.getElementById(s);
const VIDEO='https://www.youtube.com/watch?v=npYafPAM3C0&t=';
const KURS=document.documentElement.dataset.kurs!==undefined; // версія для учнів курсу
const KEY=KURS?'grubka3k':'grubka3',FILM={L:1150,pairs:5,auto:true,cx:0,cy:347,damp:'front',ring:true,done:true}; // грубка з відео
const o={ring:false,L:1100,edge:8,tops:2,pairs:4,auto:true,door:'razom',cx:0,cy:255,damp:'front',mat:'fire',clean:'both',chim:'pipe',fuel:'wood',pipe:4,glue:false,glueH:2,skin:'no',wall:'',hideG:false,done:false};
if(KURS)Object.assign(o,FILM);
const autoPairs=()=>o.L<900?3:o.L<1150?4:5; // 1100 і 1150 як на двох татових грубках
try{const s=JSON.parse(localStorage.getItem(KEY)||'{}');for(const k in o)if(typeof s[k]===typeof o[k])o[k]=s[k]}catch{}
if(o.damp==='side')o.damp='left';if(!['both','left','right'].includes(o.clean))o.clean='both';
addEventListener('pagehide',keep);document.addEventListener('visibilitychange',keep);
function keep(){try{localStorage.setItem(KEY,JSON.stringify(o));
  const id=new URLSearchParams(location.search).get('o');if(id)localStorage.setItem('g3save',JSON.stringify({id,g3:{...o,done:true}}))}catch{}}
let m=build(o),row=m.rows.length,cut=false,smoke=false,heat=false,showWeak=false,timer=0,tab='pick',q=0;
/* уроки курсу: який ряд у якому уроці */
const UR=['','Матеріали й інструмент','Основа і маяки','Дверцята','Дно груби','Перекриття груби','Канали','Перевал','Перекриття','Перехід на комин'];
const urok=r=>r<=2?2:r<=4?3:r<=9?4:r===10?5:r<=m.last-2?6:r<=m.last?7:r<=m.lastE+m.nt?8:9;
const cm=v=>String(Math.round(v/10)).replace('.',',');

/* ---------- 3D ---------- */
const box=$('view'),scene=new THREE.Scene();scene.background=new THREE.Color('#f4efea');
const cam=new THREE.PerspectiveCamera(35,1,10,30000);
const ren=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});ren.setPixelRatio(Math.min(devicePixelRatio,2));box.prepend(ren.domElement);
const ctl=new OrbitControls(cam,ren.domElement);ctl.enablePan=false;ctl.minDistance=900;ctl.maxDistance=12000;ctl.maxPolarAngle=Math.PI*.52;
scene.add(new THREE.HemisphereLight('#ffffff','#8a7a6c',2.1));
const sun=new THREE.DirectionalLight('#fff3e0',1.6);sun.position.set(-1800,3000,2600);scene.add(sun);
const floor=new THREE.Mesh(new THREE.BoxGeometry(1700,20,2300),new THREE.MeshLambertMaterial({color:'#d9cfc4'}));floor.position.y=-11;scene.add(floor);
const group=new THREE.Group();scene.add(group);
const edgeMat=new THREE.LineBasicMaterial({color:'#4a2a1a',transparent:true,opacity:.5});
const mats={},mat=(c,op)=>mats[c+op]||(mats[c+op]=new THREE.MeshLambertMaterial({color:c,transparent:!!op,opacity:op||1,depthWrite:!op}));
const CLIP=CY1+4; // розріз: знімаємо ближню половину разом із середньою стінкою
const P=(x,y,z)=>new THREE.Vector3(y-B/2,z,m.L/2-x);
const shade=c=>'#'+new THREE.Color(c).multiplyScalar(.42).getHexString();
function cube(x,y,z,dx,dy,dz,color,op,solid){
  const ghost=smoke&&!cut&&!solid;if(ghost)op=.13;
  const far=cut&&!heat&&!solid&&y>B-E-30; // у розрізі задня стінка темніша, щоб було видно канали
  if(cut){if(y+dy<=CLIP)return;if(y<CLIP){dy-=CLIP-y;y=CLIP}}
  const g=new THREE.BoxGeometry(dy,dz,dx),q=new THREE.Mesh(g,mat(far?shade(color):color,op));q.position.copy(P(x+dx/2,y+dy/2,z+dz/2));
  if(!ghost)q.add(new THREE.LineSegments(new THREE.EdgesGeometry(g),edgeMat));group.add(q);
}
const FIRE=['#d9b36c','#cfa75f','#e2c07f'],RED=['#b5482c','#a8402a','#bf5636'],DK='#333336',LT='#c9c9c9';
function iron(i){
  const door=(y0,y1,z0,z1)=>{cube(-22,y0,z0,22,y1-y0,z1-z0,DK);cube(-34,y0+18,z0+16,12,y1-y0-36,z1-z0-32,'#48484c');cube(-48,y0+24,(z0+z1)/2-8,14,40,16,LT)};
  if(i.n==='door2'){const h=i.z1-i.z0;cube(-14,115,i.z0,14,280,h,DK);door(130,380,i.z0+8,i.z0+140);door(130,380,i.z0+215,i.z1-8)}
  else if(i.n==='ash'||i.n==='fdoor')door(115,395,i.z0,i.z1);
  else if(i.n==='glass'){cube(-22,105,i.z0,22,300,i.z1-i.z0,DK);cube(-26,140,i.z0+35,6,230,i.z1-i.z0-70,'#ff9a3c',.75);cube(-48,370,i.z0+90,20,14,110,LT)}
  else if(i.n==='grate')for(let y=i.y0;y<i.y1;y+=32)cube(i.x0,y,i.z0,i.x1-i.x0,16,i.z1-i.z0,DK);
  else if(i.n==='clean'){const out=i.y===0,y=out?-14:B;cube(i.x0,y,i.z0,i.x1-i.x0,14,i.z1-i.z0,DK);cube(i.x0+14,out?-22:B+14,i.z0+14,i.x1-i.x0-28,8,i.z1-i.z0-28,'#48484c')}
  else if(i.n==='mortar')cube(i.x0,i.y0,i.z0,i.x1-i.x0,i.y1-i.y0,i.z1-i.z0,'#b7ab8f');
  else if(i.n==='damper'){ // пластина шибера з отвором
    const h=13;cube(i.x0,i.y0,i.z0,i.hx-h-i.x0,i.y1-i.y0,7,DK);cube(i.hx+h,i.y0,i.z0,i.x1-i.hx-h,i.y1-i.y0,7,DK);cube(i.hx-h,i.y0,i.z0,2*h,i.hy-h-i.y0,7,DK);cube(i.hx-h,i.hy+h,i.z0,2*h,i.y1-i.hy-h,7,DK)}
  else if(i.n==='pipe'){const g=new THREE.CylinderGeometry(i.out/2,i.out/2,i.z1-i.z0,28,1,true),q=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:'#b9bcc0',side:THREE.DoubleSide,transparent:smoke,opacity:smoke?.35:1}));q.position.copy(P(i.x,i.y,(i.z0+i.z1)/2));group.add(q)}
  else cube(i.x0,i.y0,i.z0,i.x1-i.x0,i.y1-i.y0,i.z1-i.z0,DK);
}
/* теплова картинка: 0 холодно, 1 найгарячіше. Оцінка за тим, який дим поруч, а не вимір */
const PAL=[[24,60,190],[30,170,220],[90,200,90],[255,205,40],[222,30,24]];
const pal=t=>{t=Math.max(0,Math.min(.999,t))*4;const i=t|0,f=t-i;return '#'+PAL[i].map((v,k)=>Math.round(v+(PAL[i+1][k]-v)*f).toString(16).padStart(2,'0')).join('')};
function warm(b,r){
  const x=b.x+b.dx/2,z=m.zones,n=z.length;
  if(r<=4)return r===4?.2:.06*r;
  if(r===5)return .5;if(r<=9)return .78;if(r===10)return .97;
  const T=z.map((q,i)=>[(q.a+q.b)/2,i===0?.42:q.dir<0?.6-.05*(n-1-i):.86]);let t=T[n-1][1];
  if(x<=T[0][0])t=T[0][1];else for(let i=1;i<n;i++)if(x<=T[i][0]){t=T[i-1][1]+(T[i][1]-T[i-1][1])*(x-T[i-1][0])/(T[i][0]-T[i-1][0]);break}
  if(r<=m.last)return t;if(m.lay&&r<=m.lastE)return .36;return r>m.lastE+o.tops?.22:m.lay?.28:t*.8;
}
let curves=[],puffs=[];
function draw3d(){
  for(const q of [...group.children]){q.traverse(k=>{if(k.isSprite){k.material.map.dispose();k.material.dispose()}else if(k.geometry)k.geometry.dispose()});group.remove(q)}
  curves=[];puffs=[];
  m.rows.slice(0,row).forEach((R,ri)=>{
    const now=ri===row-1&&row<m.rows.length;
    R.b.forEach((b,i)=>cube(b.x,b.y,b.z,b.dx,b.dy,b.dz,heat?pal(warm(b,R.r)):now?(b.fire?'#ffd978':'#ef6a3f'):(b.fire?FIRE:RED)[(i*7+ri*2)%3]));
    R.iron.forEach(iron);
    if(ri>=row-2)for(const [a,b,c,d] of R.wire)cube(Math.min(a,c)-2,Math.min(b,d)-2,R.z+121,Math.abs(c-a)+4,Math.abs(d-b)+4,5,'#8d9299');
  });
  if(!heat&&!o.hideG&&row===m.rows.length){
    if(m.skin)coat(0,0,m.L,B,0,m.H,.72,free());
    if(o.glue&&m.brick){const [hx,hy]=chHalf();coat(m.cx-hx,m.cy-hy,2*hx,2*hy,m.H+12,m.top,.45,freeC())}}
  if(showWeak)for(const w of weak(m)){if(w.r>row)continue;const s=w.ax==='x'?[w.pos-12,w.at?B:-14,24,14]:[w.at?m.L:-14,w.pos-12,14,24];cube(s[0],s[1],w.z-90,s[2],s[3],180,'#ff1e00')}
  if(smoke)drawSmoke();
}
// які боки відкриті: f дверцята, b зад, l ліворуч, r праворуч. Те, що стоїть біля стіни, не обтягуємо
const free=()=>({f:true,b:!o.wall.includes('back'),l:!o.wall.includes('left'),r:!o.wall.includes('right')}),chHalf=()=>m.thick?[190,B/2]:[162.5,162.5];
const freeC=()=>{const F=free(),[hx,hy]=chHalf();return {f:true,b:F.b||m.cx+hx<m.L-15,l:F.l||m.cy-hy>15,r:F.r||m.cy+hy<B-15}}; // комин при стіні лише тоді, коли він на краю
function coat(x,y,X,Y,z,top,k0,F){ // клей, алюмінієві кутики; вище від k0 видно сітку
  const t=12,h=top-z,G='#a9a7a2';
  if(F.l)cube(x-t,y-t,z,X+2*t,t,h,G);if(F.r)cube(x-t,y+Y,z,X+2*t,t,h,G);if(F.f)cube(x-t,y,z,t,Y,h,G);if(F.b)cube(x+X,y,z,t,Y,h,G);
  for(const a of [0,1])for(const b of [0,1]){if(!(a?F.b:F.f)||!(b?F.r:F.l))continue;const u=a?x+X+t:x-t,v=b?y+Y+t:y-t;cube(a?u-22:u-3,b?v:v-3,z,25,3,h,'#e6e9ec');cube(a?u:u-3,b?v-22:v-3,z,3,25,h,'#e6e9ec')}
  if(smoke)return;
  const pts=[],z0=z+h*k0,e=t+2,ln=(a,b)=>pts.push(P(...a),P(...b));
  for(const [v,on] of [[y-e,F.l],[y+Y+e,F.r]]){if(!on||cut&&v<CLIP)continue;for(let k=z0;k<top;k+=28)ln([x,v,k],[x+X,v,k]);for(let k=x+14;k<x+X;k+=28)ln([k,v,z0],[k,v,top])}
  for(const [u,on] of [[x-e,F.f],[x+X+e,F.b]]){if(!on)continue;const y0=cut?Math.max(y,CLIP):y;for(let k=z0;k<top;k+=28)ln([u,y0,k],[u,y+Y,k]);for(let k=y+14;k<y+Y;k+=28)if(k>=y0)ln([u,k,z0],[u,k,top])}
  group.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:'#e8762c'})));
}
function drawSmoke(){ // кожна нитка = один канал: 4 вгору, 2 вниз, 2 в комин
  const z=m.zones,mid=q=>(q.a+q.b)/2,ups=z.filter((q,i)=>q.dir>0&&i>0),dn=z.filter(q=>q.dir<0),zb=m.zOf(m.first)+130,zt=m.zOf(m.last)+30,f=mid(z[0]);
  const up0=z.findIndex((q,i)=>i>0&&q.dir>0);
  for(const y of [144,366])ups.forEach((u,ui)=>{
    const d=dn.length>1?dn[dn.length-1-ui]||dn[0]:dn[0],off=ups.length>1&&dn.length===1?(ui?28:-28):0,ud=mid(u),dd=mid(d)+off,ff=f+(ups.length>1?(ui?24:-24):0),hi=zt+(ui?45:-15),lo=zb-(ui?45:0),zl=m.zOf(m.last+2)+125+(ui?45:-35);
    const end=m.lay?[P(ff,y,zl-90),P(ff+60,y,zl),P(m.cx-120,y,zl),P(m.cx,(y+m.cy)/2,m.H-20)]:[P(ff,y,zt),P(m.cx,(y+m.cy)/2,m.H+40)];
    const c=new THREE.CatmullRomCurve3([P(270,y,430),P(ud-60,y,600),P(ud,y,820),P(ud,y,hi-140),P(ud-50,y,hi),P(dd+45,y,hi),P(dd,y,hi-140),P(dd,y,lo+110),P(dd-45,y,lo-20),P(ff+35,y,lo-20),P(ff,y,lo+130),...end,P(m.cx,m.cy,m.top+500)],false,'catmullrom',.25);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(c,200,8,8),new THREE.MeshBasicMaterial({color:'#5b9be0',transparent:true,opacity:.55})));
    for(let i=0;i<16;i++){const p=new THREE.Mesh(new THREE.SphereGeometry(23,12,10),new THREE.MeshBasicMaterial());p.userData={t:i/16,c};group.add(p);puffs.push(p)}});
  // приблизні температури: топка і вхід у комин з довідників, між ними поділено рівно
  const T=o.fuel==='coal'?['1000–1200°','600–800°','350–500°','150–250°']:['800–1000°','500–700°','300–450°','120–250°'],mx=mid(z[z.length-1]),d1=mid(dn[0]);
  tag(T[0],P(300,B/2,470));tag(T[1],P(mx,B/2,m.zOf(m.first+2)));tag(T[2],P(d1,B/2,m.zOf(m.last-1)));tag(T[3],P(m.cx,B/2,m.H+190));
  // сажа лягає на дно: під опускним каналом і в лежачому каналі
  const heap=(x,w,z0,h)=>{for(const y of [144,366]){if(cut&&y<CLIP)continue;
    for(const [dx,dy,k] of [[0,0,1],[-.42,18,.6],[.45,-14,.55],[.1,30,.5]]){const g=new THREE.SphereGeometry(1,20,10,0,Math.PI*2,0,Math.PI/2),q=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:'#0b0a0a'}));q.scale.set(66*k+8,h*k,w*k);q.position.copy(P(x+dx*w,y+dy,z0));group.add(q)}}};
  const dz=z.slice(0,up0),dx0=(dz[1].a+dz[dz.length-1].b)/2;
  heap(dx0,Math.min(150,(dz[dz.length-1].b-dz[1].a)/2),m.zOf(m.first)-2,105);tag('сажа',P(dx0,B+40,m.zOf(m.first)-175),1);
  if(m.lay){const lx=Math.min(m.cx,m.L-170);heap(lx,120,m.zOf(m.last+2)-2,85);heap((lx+z[0].b)/2,90,m.zOf(m.last+2)-2,50);tag('сажа',P(lx,B+40,m.zOf(m.last+2)-175),1)}
  tint();
}
function tag(t,p,s){
  const c=document.createElement('canvas');c.width=320;c.height=84;const g=c.getContext('2d');g.fillStyle='#1d1a18';g.beginPath();g.roundRect(0,0,320,84,20);g.fill();g.fillStyle=s?'#fff':'#ffd978';g.font='700 48px system-ui,sans-serif';g.textAlign='center';g.fillText(t,160,59);
  const x=new THREE.CanvasTexture(c);x.colorSpace=THREE.SRGBColorSpace;const q=new THREE.Sprite(new THREE.SpriteMaterial({map:x,depthTest:false,toneMapped:false}));s?q.scale.set(430,113,1):q.scale.set(620,163,1);q.position.copy(p);q.renderOrder=9;group.add(q);
}
const tint=()=>{for(const p of puffs){const u=p.userData;p.position.copy(u.c.getPointAt(u.t));p.material.color.set(u.t<.3?'#ff5a14':u.t<.6?'#e08a4a':'#66727f')}};
let last=performance.now();
ren.setAnimationLoop(now=>{
  const dt=Math.min(.05,(now-last)/1000);last=now;
  for(const q of puffs){const u=q.userData;u.t=(u.t+dt*.07)%1;}tint();
  ctl.update();ren.render(scene,cam);
});
function view(){
  const h=m.top+300,a=cam.aspect,d=Math.max(h*1.75,1750/a*1.5);
  ctl.target.set(0,h*.45,0);cut||smoke?cam.position.set(-d*.93,h*.55+d*.12,d*.34):cam.position.set(-d*.62,h*.5+d*.22,d*.76);ctl.update();
}
const fit=()=>{const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;ren.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()};
new ResizeObserver(fit).observe(box);

/* ---------- план ряду ---------- */
function plan(){
  const R=m.rows[row-1],S=m.L;let s=`<svg viewBox="-60 -20 ${S+80} ${B+40}" role="img" aria-label="План ряду ${row}"><rect width="${S}" height="${B}" fill="${R.kind.startsWith('комин')?'#efe8e1':'#4a423c'}"/>`;
  for(const b of R.keep||[])s+=`<rect x="${b.x}" y="${b.y}" width="${b.dx}" height="${b.dy}" rx="4" fill="#a58a5b" stroke="#3a2015" stroke-width="3"/>`;
  const seen=R.b.filter(b=>b.dz===120||!R.b.some(q=>q!==b&&q.z>b.z&&q.x<b.x+b.dx&&b.x<q.x+q.dx&&q.y<b.y+b.dy&&b.y<q.y+q.dy));
  for(const b of seen){s+=`<rect x="${b.x}" y="${b.y}" width="${b.dx}" height="${b.dy}" rx="4" fill="${b.fire?'#d9b36c':'#c0563a'}" stroke="#3a2015" stroke-width="3"/>`;
    if(b.cut){const v=b.dx<b.dy,X=b.x+b.dx/2,Y=b.y+b.dy/2,l=b.len>=249?Math.min(b.dx,b.dy):b.len;s+=`<text x="${X}" y="${Y+13}" font-size="38" text-anchor="middle" fill="${b.fire?'#1d1a18':'#fff'}" font-family="system-ui,sans-serif"${v?` transform="rotate(-90 ${X} ${Y})"`:''}>${cm(l)}</text>`}}
  for(const i of R.iron){
    if(i.n==='grate')for(let y=i.y0;y<i.y1;y+=32)s+=`<rect x="${i.x0}" y="${y}" width="${i.x1-i.x0}" height="16" fill="#9aa0a6"/>`;
    else if(i.n==='angle')s+=`<rect x="${i.x0}" y="${i.y0}" width="${i.x1-i.x0}" height="${i.y1-i.y0}" fill="none" stroke="#111" stroke-width="5" stroke-dasharray="16 10"/>`;
    else if(i.n==='damper'){const x0=Math.max(-55,i.x0),y0=Math.max(-18,i.y0);s+=`<rect x="${x0}" y="${y0}" width="${i.x1-x0}" height="${i.y1-y0}" fill="#333" opacity=".8"/><rect x="${i.hx-13}" y="${i.hy-13}" width="26" height="26" fill="#fff"/>`}
    else if(i.n==='clean')s+=`<rect x="${i.x0}" y="${i.y===0?-14:B-20}" width="${i.x1-i.x0}" height="34" fill="#9aa0a6"/>`;
    else if(i.n==='pipe')s+=`<circle cx="${i.x}" cy="${i.y}" r="${i.d/2}" fill="none" stroke="#7a7f85" stroke-width="10"/>`;
  }
  if(row>=3&&row<=9)s+=`<rect x="-36" y="118" width="32" height="274" fill="${row===5&&o.door!=='razom'?'none':'#333'}"/>`;
  for(const [a,b,c,d] of R.wire)s+=`<path d="M${a} ${b}L${c} ${d}" stroke="#e9edf0" stroke-width="9"/><path d="M${a} ${b}L${c} ${d}" stroke="#6d747b" stroke-width="5"/>`;
  $('plan').innerHTML=s+'</svg>';
  const cutN=R.b.filter(b=>b.cut).length;
  $('rowN').textContent=`Ряд ${row} з ${m.rows.length}`;$('kind').textContent=R.kind;
  $('todo').innerHTML=R.todo.map(t=>`<li>${t}</li>`).join('');
  $('rowInfo').textContent=`Цегла ${R.b.every(b=>b.fire)?'вогнетривка':'червона'}: цілих ${R.b.length-cutN}, різаних ${cutN}.`;
  if(KURS){const u=urok(row);$('vid').href='/kurs#urok-'+u;$('vid').removeAttribute('target');$('vid').textContent=`▶ До уроку ${u}`;
    for(const b of $('ur').children){const on=+b.dataset.u===u;if(on&&b.getAttribute('aria-pressed')!=='true')$('ur').scrollTo({left:b.offsetLeft-60,behavior:'smooth'});b.setAttribute('aria-pressed',on)}return}
  $('vid').hidden=R.vid==null;$('vid').href=VIDEO+R.vid+'s';$('vid').textContent=`▶ Відео (${Math.floor(R.vid/60)}:${String(R.vid%60).padStart(2,'0')})`;
}

/* ---------- матеріали ---------- */
let list=[],n=null;
const BRKG=4.5; // цеглина з розчином, кг
let PM=31; // цеглин на метр димаря: на ребро 4 в ряду, за ДБН 5 ложком
// клей і сітка на відкриті боки. Клей: 3,3 м² з мішка 25 кг, шар десь 5 мм (Andre: на грубу йде 1,5–2 мішки).
// Сітка: 2 шари, смуги по 1 м, нахлест 10 см по висоті і там, де коло замикається. Кутик лише на відкриті ріжки.
const wrap=(F,X,Y,h)=>{const w=(F.f+F.b)*Y+(F.l+F.r)*X,k=(F.f+F.b)*(F.l+F.r);
  return {glue:Math.max(1,Math.ceil(w*h/3.3-.25)),mesh:Math.ceil((w+(k===4?.1:0))*(h+.1*(Math.ceil((h-.1)/.9)-1))*2-.05),ang:Math.ceil(k*h/3)}};
const gh=()=>Math.min(o.glueH,o.pipe),mt=v=>String(v).replace('.',',')+' м'; // скільки метрів комина стягуємо
const wrapRows=w=>w?[['Клей термостійкий, 25 кг',w.glue,'мішків'],['Сітка фасадна, 2 шари',w.mesh,'м²'],['Кутик алюмінієвий 3 м',w.ang,'шт']]:[];
const ICO0={'Клей':'bag','Сітка':'gr','Кутик':'ang'};
const ICO={ // сірі обриси; перше слово = початок назви в списку
  stack:['','<path d="M2 25h13v6H2zM17 25h13v6H17zM9.5 17h13v6h-13z"/>'],bag:['Мертель','<path d="M6 7c4 2 16 2 20 0l1.5 21c-5 2-18 2-23 0zM6 7L4 3M26 7l2-4M6 7c4-2 16-2 20 0"/><text x="16" y="21" font-size="8" text-anchor="middle" fill="#8b8580" stroke="none" font-family="system-ui,sans-serif" font-weight="700">МШ</text>'],
  kg:['','<path d="M3 27h26v4H3zM6 27l3-16h14l3 16M7 11h18V7H7z"/><circle cx="16" cy="19" r="5"/><path d="M16 19l2.5-3"/>'],
  br:['Цегла','<path d="M2 14l8-6h20l-8 6zM2 14h20v10H2zM22 14l8-6v10l-8 6"/>'],wire:['Дріт','<ellipse cx="16" cy="11" rx="12" ry="6"/><ellipse cx="16" cy="11" rx="7" ry="3"/><path d="M4 11v4c0 8 24 8 24 0v-4M4 15v4c0 8 24 8 24 0v-4M28 19c0 4 1 6 3 7"/>'],
  ang:['Кутник','<path d="M2 15v12h11v-3H5V15zM2 15l15-9h3l-15 9M20 6v8M13 27l17-10v-3H20L5 24M13 24l17-10"/>'],gr:['Рушта','<path d="M3 7h26v18H3zM9 7v18M16 7v18M23 7v18"/>'],
  cl:['Дверці','<path d="M5 5h22v22H5zM9 9h14v14H9zM19 16h2"/>'],dr:['Дверцята','<path d="M6 3h20v26H6zM10 7h12v12H10zM10 24h12"/>'],sh:['Шибер','<path d="M2 12h20v10H2zM22 15h8v4h-8"/><circle cx="16" cy="17" r="1.5"/>'],pi:['Труба','<path d="M9 5v23M23 5v23"/><ellipse cx="16" cy="5" rx="7" ry="2.5"/><path d="M9 28c0 3 14 3 14 0"/>']};
const ico=k=>k?`<svg class="ic" viewBox="0 0 32 33" aria-hidden="true">${ICO[k][1]}</svg>`:'';
function calc(){
  PM=m.thick?65:31;n=count(m);const more=m.brick?Math.max(0,Math.round(o.pipe*PM)-(m.thick?5:4)*m.nc):0;
  n.red.need+=more;n.kg=Math.round((n.kg+more*BRKG)/50)*50;const up=(v,s)=>Math.ceil(v/s)*s,all=n.fire.need+n.red.need,ch=m.brick?Math.min(n.red.need,o.pipe*PM):0,buyF=up(n.fire.need*1.1,10),buyR=up((n.red.need-ch)*1.1,10),buyC=up(ch*1.1,10),merC=Math.ceil(7*ch/350),mer=Math.ceil(7*(all-ch)/350); // комин рахуємо окремо
  $('kBrI').innerHTML=ico('stack');$('kMeI').innerHTML=ico('bag');$('kKgI').innerHTML=ico('kg');
  const [hx,hy]=chHalf(),wS=m.skin&&wrap(free(),m.L/1000,B/1000,m.H/1000),wC=m.brick&&o.glue&&wrap(freeC(),2*hx/1000,2*hy/1000,gh());
  list=[['Грубка',1],['Цегла вогнетривка',buyF,'шт'],['Цегла червона',buyR,'шт'],['Мертель',mer,'мішків'],['Дріт 2 мм',up(n.wire+5,5),'м'],['Кутник 40 мм',(o.door==='razom'?1:2)+(m.ring?1:0),'м'],['Рушта',1,'шт'],
    ...(o.door==='razom'?[['Дверцята високі, 25×50 см',1,'шт']]:[[o.door==='sklo'?'Дверцята зі склом':'Дверцята топкові',1,'шт'],['Дверцята піддувала',1,'шт']]),
    ['Дверці на чистку 13×13',(o.clean==='both'?2:1)*(m.lay?2:1),'шт'],['Шибер',1,'шт'],...wrapRows(wS),['Комин',1],['Цегла червона',buyC,'шт'],['Мертель',merC,'мішків'],['Труба сендвіч 150',m.brick?0:o.pipe,'м'],...wrapRows(wC)].filter(r=>r[1]).map(r=>r[2]==='мішків'?[r[0],r[1],r[1]===1?'мішок':r[1]<5?'мішки':'мішків']:r);
  $('kBr').textContent=buyF+buyR+buyC;$('kMe').textContent=mer+merC;$('kKg').textContent='≈'+(n.kg/1000).toFixed(1).replace('.',',')+' т';
  $('mat').innerHTML=list.map(([a,q,u])=>!u?`<tr class="g"><td colspan="2">${a}</td></tr>`:`<tr><td>${ico(ICO0[a.split(' ')[0]]||Object.keys(ICO).find(k=>ICO[k][0]&&a.startsWith(ICO[k][0])))}${a}</td><td>${String(q).replace('.',',')} ${u}</td></tr>`).join('');
  $('detail').textContent=`На грубку піде приблизно ${up(all,10)} цеглин${m.brick?`, з них димар ${up(o.pipe*PM,10)}`:''}. У списку вже є запас 10%, бо цегла бʼється.${wS||wC?' Клей: мішок десь на 3 м². Сітка: 2 шари з нахлестом 10 см. Боки біля стіни не рахуємо.':''}`;mkMsg();
  checks();
}

/* ---------- перевірка ---------- */
function checks(){
  $('pipe').value=o.pipe;$('pN').textContent=String(o.pipe).replace('.',',')+' м';
  const w=weak(m),h=((m.brick?m.H:m.top)-m.grateZ)/1000+o.pipe,f=x=>x.toFixed(1).replace('.',','),area=o.L*B/1e6,rows=[...new Set(w.map(x=>x.r))];
  const C=[[h>=5?'ok':'no',h>=5?'Тяга: висоти вистачає':'Тяга: труба закоротка',`Від рушти до верху труби ${f(h)} м. За ДБН треба від 5 м.`],
    [m.narrow[0]>=280?'ok':'no',m.narrow[0]>=280?'Дим проходить скрізь':'Завузько для диму',`Найвужче місце: ${m.narrow[1]}, ${m.narrow[0]} см². За ДБН канал для такої грубки від 14×20, це 280 см².`],
    [w.length?'ask':'ok',w.length?`Слабкі місця: ${w.length}`:'Шви перевʼязані',w.length?`Шов над швом у рядах ${rows.join(', ')}. Там обовʼязково дріт. Особливо де найгарячіше: перекриття топки й задні канали, глянь кнопку «Тепло».`:'Ніде шов не стоїть над швом.',w.length?'weak':''],
    ['ask',`Вага приблизно ${Math.round(n.kg/50)*50} кг`,`Основа рівно під грубку: 51×${cm(o.L)} см. Глибина приблизно 50 см: 25 см щебеню і 25 см бетону. Якщо земля мокра або глина, глибше.`],
    ['ask','Шибер з отвором','Отвір від 15×15 мм (ДБН). Або зріж ріжок шибера, щоб дірка була завжди. Не закривати, поки є жар, і поставити датчик чадного газу.'],
    ...(m.brick?[['ask',`Із них димар ${Math.round(o.pipe*PM*BRKG/50)*50} кг`,m.thick?'Комин за ДБН важчий, тому основа й стінки під ним мають бути міцні.':'Стінка тонка, тому комин треба стягнути від низу до верху.'],
      ...(o.glue?[['ok',`Комин стягнуто на ${mt(gh())}${gh()<o.pipe?` із ${mt(o.pipe)}`:''}`,'Клей товсто, десь 5 мм, сітка у 2 шари з нахлестом 10 см, кутики на відкритих ріжках. Клей бери термостійкий: звичайний фасадний тримає лише до 70°.']]:m.thick?[]:[['no','Комин ще не стягнутий','У кроці «Де комин?» вибери «так, стягнути»: додасться клей, кутики й сітка.']])]:[]),
    ...(o.wall.includes('left')&&o.clean!=='right'||o.wall.includes('right')&&o.clean!=='left'?[['no','Дверці на чистку біля стіни','Там їх не відкриєш. Вибери інший бік у кроці «Де чистити канали?».']]:[]),
    ...(o.wall.includes(o.damp)?[['no','Шибер упреться в стіну','Вибери інший бік у кроці «Де комин?».']]:[]),
    ...(m.skin?[['ask','Грубку обтягуємо одразу, ще мокру','Клей термостійкий, сітка у 2 шари. Тому перші дні топи потроху, щоб волога вийшла повільно.']]:[]),
    ...(o.fuel==='coal'?[[m.brick?'ask':'no',m.brick?'Вугілля':'Вугілля не для сендвіч-труби',m.brick?'Горить гарячіше за дрова. Топка лише з вогнетривки, рушта товста.':'ДБН не дозволяє нержавійку для вугілля. Вибери димар із цегли.']]:[]),
    ...(m.lay?[['ask','Лежачий канал зверху','Дим проходить довше, тому тяга слабша. Скільки рядів і де чистка, має сказати тато.']]:[]),
    ['no','Порядовку ще не перевірив майстер','До цього за нею не класти.']];
  $('checks').innerHTML=C.map(([k,t,d,b])=>`<div class="c ${k}"><b>${k==='ok'?'✓':k==='no'?'✕':'!'}</b><div><strong>${t}</strong><span>${d}</span>${b?`<br><button id="wk">${showWeak?'Сховати':'Показати на грубці'}</button>`:''}</div></div>`).join('');
  norms();
  if($('wk'))$('wk').onclick=()=>{showWeak=!showWeak;if(showWeak){cut=smoke=heat=false;row=m.rows.length}sync();checks()};
}

/* як робимо ми і як за ДБН В.2.5-67 */
function norms(){
  const N=[...(m.brick?[['Стінка цегляного димаря','6,5 см на ребро, стягнуто клеєм, кутиками й сіткою у 2 шари','12 см. Вибери «цегла 12 см» у кроці «Де комин?»'],
      ['Дерево біля димаря','дві плити пресованої вати з фольгою, 6 см','біля даху 13 см; у стелі 50 см від диму до дерева, 38 см до захищеного']]:
     [['Труба','сендвіч 150, на 4 метрах тягне добре','отвір не менший за канал: для каналу 14×20 це труба 200'],
      ['Дерево біля сендвіч-труби','OSB із зазором, прохід закрито негорючим','біля даху 13 см. У паспорті труби число після G, це відступ у міліметрах. Schiedel 150: ізоляція 50 мм G25, ізоляція 25 мм G75']]),
    ['Висота від рушти до верху','4 м над грубкою','від 5 м'],
    ['Отвір у шибері','отвір або зрізаний ріжок','від 15×15 мм'],
    ['Деревʼяна стіна біля грубки',null,'32 см, а якщо стіна захищена, 26 см (стінка каналів 6,5 см)'],
    ['Підлога перед дверцятами',null,'на дереві металевий лист 70×50 см'],
    ['Вугілля',null,'не для нержавійки, лише цегляний димар']];
  $('norms').innerHTML=N.map(([t,a,b])=>`<div class="n"><strong>${t}</strong>${a?`<div><em>Ми</em>${a}</div>`:''}<div><em class="d">ДБН</em>${b}</div></div>`).join('')+(m.brick&&!m.thick?'<p class="hint">Про вату: за моїм розрахунком, коли дим 200°, дерево за 6 см вати має десь 75°, а коли 400°, десь 135°. Довго тримати дерево гарячішим за 100° не можна.</p>':'');
}

/* ---------- вибір: одне питання на екрані ---------- */
const shots={};
function snap(over,mode){ // маленька картинка варіанта, намальована тією самою моделлю
  const key=JSON.stringify([{...o,pipe:0},over,mode]);if(shots[key])return shots[key];
  const h0=heat,g0=o.hideG;heat=false;if(over.skin)o.hideG=false;const keep=[m,row,cut,smoke,showWeak,cam.position.clone(),ctl.target.clone(),cam.aspect];
  m=build({...o,...over});row=m.rows.length;cut=mode==='cut';smoke=cut;showWeak=false;
  cam.aspect=.8;cam.updateProjectionMatrix();ren.setPixelRatio(1);ren.setSize(240,300);draw3d();
  if(mode==='door'){cam.position.set(-420,620,m.L/2+1150);cam.lookAt(0,330,m.L/2)}else{view();if(mode==='R')cam.position.x*=-1;cam.lookAt(ctl.target)}
  ren.render(scene,cam);const url=ren.domElement.toDataURL('image/jpeg',.8);
  [m,row,cut,smoke,showWeak]=keep;heat=h0;o.hideG=g0;cam.position.copy(keep[5]);ctl.target.copy(keep[6]);cam.aspect=keep[7];ren.setPixelRatio(Math.min(devicePixelRatio,2));fit();draw3d();ctl.update();
  return shots[key]=url;
}
const at=()=>[m.cx,m.cy];
const DR=[['left','◀ вліво'],['front','до себе'],['back','назад'],['right','вправо ▶']],outOk=d=>d==='front'?!o.cx:d==='back'?o.cx>=o.L-230:true;
function note(){$('chN').textContent=`Каналів ${2*o.pairs}${o.auto?', підібрано під довжину':''}.`;$('tpN').textContent=o.tops===3?'Перший ряд іще не закриває, лише напускаємо цеглу. Це для ширших грубок.':''}
const Q=[
  {t:'Який розмір?',html:()=>`<label class="sl">Довжина <b>${cm(o.L)} см</b><input type="range" id="len" min="700" max="1300" step="50" value="${o.L}"></label><label class="sl">Висота <b>${cm(m.H)} см</b><input type="range" id="h" min="${o.cx?7:5}" max="9" value="${Math.max(o.edge,o.cx?7:5)}"></label><p class="hint">Ширина 51 см, на дві цеглини. Висота міняється цілими рядами. <span id="chN"></span></p>
    <h3>Рядів перекриття зверху</h3><div class="two t0"><button data-tp="2" aria-pressed="${o.tops===2}">2 ряди</button><button data-tp="3" aria-pressed="${o.tops===3}">3 ряди</button></div><p class="hint" id="tpN"></p>`,
    on(){note();$('len').oninput=e=>{const back=o.cx&&o.cx>=o.L-170;o.L=+e.target.value;if(o.cx)o.cx=back?o.L-163:Math.min(o.cx,o.L-163);if(o.auto||o.pairs===5&&o.L<1000||o.pairs===4&&o.L<900){o.pairs=autoPairs();o.auto=true}ch(1)};$('h').oninput=e=>{o.edge=+e.target.value;ch(1)};for(const b of $('a').querySelectorAll('[data-tp]'))b.onclick=()=>{o.tops=+b.dataset.tp;ch()}}},
  {t:'Які дверцята?',k:'door',mode:'door',opt:[['razom','Високі','топка й піддувало в одній рамі','Ставимо найчастіше'],['okremo','Двоє окремих','топка і піддувало'],['sklo','Зі склом','видно вогонь, піддувало окремо']]},
  {t:'Де комин?',html:()=>{const c=at();return `<p class="hint">Потягни комин куди треба: назад, посередині, вліво, вправо.</p><svg id="drag" viewBox="-70 -30 ${o.L+230} ${B+60}"><rect width="${o.L}" height="${B}" rx="8" fill="#c0563a"/><rect x="-40" y="118" width="36" height="274" fill="#333"/><text transform="translate(${o.cx&&o.cx<o.L*.55?o.L-45:48} ${B/2}) rotate(-90)" font-size="40" text-anchor="middle" fill="#fff" font-family="system-ui,sans-serif">${o.cx&&o.cx<o.L*.55?'зад':'дверцята'}</text><g id="cm" transform="translate(${c[0]-162} ${c[1]-162})"><rect x="${o.damp==='front'?-170:o.damp==='back'?162:122}" y="${o.damp==='left'?-170:o.damp==='right'?162:122}" width="${/front|back/.test(o.damp)?333:80}" height="${/front|back/.test(o.damp)?80:333}" rx="8" fill="#444"/><rect width="325" height="325" rx="8" fill="#ffb800" stroke="#1d1a18" stroke-width="6"/><circle cx="162" cy="162" r="80" fill="#1d1a18"/></g></svg>
    <p class="hint">${o.cx?'Останній канал угорі лягає і веде дим до комина. Канали тоді на два ряди нижчі.':'Спереду, над дверцятами: дим одразу йде вгору.'}</p><h3>Димар далі</h3><div class="two t0"><button data-c="pipe" aria-pressed="${o.chim==='pipe'}">сендвіч-труба</button><button data-c="brick" aria-pressed="${o.chim==='brick'}">цегла на ребро, як ми</button><button data-c="dbn" aria-pressed="${o.chim==='dbn'}" class="wide">цегла 12 см, за ДБН</button></div>${m.brick?`<h3>Стягнути комин клеєм?</h3><div class="two t0"><button data-g="" aria-pressed="${!o.glue}">ні</button><button data-g="1" aria-pressed="${o.glue}">так, стягнути</button></div>${o.glue?`<label class="sl">Скільки метрів стягнути <b>${mt(gh())}</b><input type="range" id="gh" min="0.5" max="${o.pipe}" step="0.5" value="${gh()}"></label>`:''}<p class="hint${o.glue||m.thick?'':' warn'}">${o.glue?'Рахуємо від верху грубки. Клей, кутики й сітка у 2 шари вже в «Матеріалах».':m.thick?'Можна, але стінка 12 см тримає і без цього.':'Комин на ребро обовʼязково треба стягнути.'}</p>`:''}<h3>Шибер витягати</h3><div class="four t0">${DR.map(([v,t])=>`<button data-d="${v}" aria-pressed="${o.damp===v}">${t}</button>`).join('')}</div>${outOk(o.damp)?'':'<p class="hint warn">Так він висуватиметься над грубкою, дістати незручно. Краще назовні.</p>'}`},
    on(){const g=$('drag'),c=$('cm');let st=null,cur=null;const W=()=>(o.L+230)/g.clientWidth;
      const lim=(x,y)=>m.thick?[Math.max(190,Math.min(o.L-190,x)),B/2]:[Math.max(163,Math.min(o.L-163,x)),Math.max(163,Math.min(B-163,y))];
      g.onpointerdown=e=>{g.setPointerCapture(e.pointerId);st=[e.clientX,e.clientY,...at()];cur=null};
      g.onpointermove=e=>{if(!st)return;cur=lim(st[2]+(e.clientX-st[0])*W(),st[3]+(e.clientY-st[1])*W());c.setAttribute('transform',`translate(${cur[0]-162} ${cur[1]-162})`)};
      g.onpointerup=e=>{if(!st)return;const b=g.getBoundingClientRect();if(Math.hypot(e.clientX-st[0],e.clientY-st[1])<6||!cur)cur=lim((e.clientX-b.left)*W()-70,(e.clientY-b.top)*W()-30);st=null;
        o.cx=cur[0]<320?0:Math.round(cur[0]/10)*10>=o.L-175?o.L-163:Math.round(cur[0]/10)*10;o.cy=Math.abs(cur[1]-B/2)<25?255:Math.round(cur[1]);if(!outOk(o.damp))o.damp=o.cx>=o.L-230?'back':'left';ch()};
      for(const b of $('a').querySelectorAll('[data-c]'))b.onclick=()=>{o.chim=b.dataset.c;ch()};
      if($('gh'))$('gh').oninput=e=>{o.glueH=+e.target.value;e.target.parentNode.querySelector('b').textContent=mt(gh());calc()};
      for(const b of $('a').querySelectorAll('[data-g]'))b.onclick=()=>{o.glue=!!b.dataset.g;o.hideG=false;ch()};
      for(const b of $('a').querySelectorAll('[data-d]'))b.onclick=()=>{o.damp=b.dataset.d;ch()}}},
  {t:'Де чистити канали?',k:'clean',mode:v=>v==='right'?'R':'side',hint:()=>`Дверці стоять там, де лягає сажа: на дні каналів${o.cx?' і в лежачому каналі зверху':''}. З топки сажа вигоряє сама.`,opt:[['left','Зліва','другий канал дістанеш через отвір усередині'],['right','Справа','другий канал дістанеш через отвір усередині'],['both','З обох боків','найлегше чистити']]},
  {t:'Скільки каналів?',k:'pairs',mode:'cut',opt:[[3,'6 каналів','2 вгору, 2 вниз, 2 в комин'],[4,'8 каналів','4 вгору, 2 широкі вниз, 2 в комин'],[5,'10 каналів','4 вгору, 4 вниз, 2 в комин']],
    off:v=>v===4&&o.L<900||v===5&&o.L<1000,rec:()=>autoPairs()},
  {t:'Яка цегла?',k:'mat',mode:'all',opt:[['fire','Вогнетривка','основа й комин червоні','Кладемо так'],['red','Червона','лише топка вогнетривка']]},
  {t:'Обтягнути грубку клеєм?',k:'skin',mode:'all',opt:[['no','Ні','лишаємо цеглу'],['yes','Так, обтягнути','додасться клей, сітка у 2 шари й кутики']],
    more:()=>`<h3>Які боки стоять біля стіни?</h3><div class="three t0">${[['left','ліворуч'],['back','ззаду'],['right','праворуч']].map(([v,t])=>`<button data-w="${v}" aria-pressed="${o.wall.includes(v)}">${t}</button>`).join('')}</div><p class="hint">Можна вибрати кілька. Ці боки не обтягуємо, тому клею й сітки піде менше. Ліворуч і праворуч, якщо дивитись на дверцята.</p>`,
    on(){for(const b of $('a').querySelectorAll('[data-w]'))b.onclick=()=>{const w=o.wall.split(' ').filter(Boolean),v=b.dataset.w;o.wall=(w.includes(v)?w.filter(k=>k!==v):[...w,v]).join(' ');ch()}}},
];
function ask(){
  const c=Q[q];$('q').textContent=c.t;$('stp').textContent=`Крок ${q+1} з ${Q.length}`;$('dots').innerHTML=Q.map((_,i)=>`<i class="${i<=q?'on':''}"></i>`).join('');
  if(c.html){$('a').innerHTML=c.html();c.on()}
  else{$('a').innerHTML=(c.hint?`<p class="hint">${c.hint()}</p>`:'')+'<div class="cards">'+c.opt.map(([v,t,d,b])=>{const off=c.off&&c.off(v),rec=b||(c.rec&&c.rec()===v?'Радимо':'');return `<button class="card" data-v="${v}" aria-pressed="${o[c.k]===v}" ${off?'disabled':''}>${off?'':`<img alt="" src="${snap({[c.k]:v},typeof c.mode==='function'?c.mode(v):c.mode)}">`}${rec&&!off?`<em>${rec}</em>`:''}<span>${t}</span><small>${off?`від ${v===5?100:90} см довжини`:d}</small></button>`}).join('')+'</div>'+(c.more?c.more():'');if(c.on)c.on();
    for(const b of $('a').querySelectorAll('.card'))b.onclick=()=>{if(c.k==='pairs'){o.pairs=+b.dataset.v;o.auto=o.pairs===autoPairs()}else o[c.k]=b.dataset.v;if(c.k==='skin')o.hideG=false;ch()}}
  $('qb').disabled=q===0;$('qn').textContent=q===Q.length-1?'Готово ›':'Далі ›';
}
function ch(slide){ // щось змінили
  m=build(o);row=m.rows.length;head();calc();show();
  if(slide){const L=$('a').querySelectorAll('.sl b');L[0].textContent=cm(o.L)+' см';L[1].textContent=cm(m.H)+' см';note();view()}else ask();
}
$('qb').onclick=()=>{q--;ask();scrollTo(0,0)};$('qn').onclick=()=>{scrollTo(0,0);if(q<Q.length-1){q++;ask()}else{o.done=true;go2('mat')}};

/* ---------- керування ---------- */
const glueB=()=>{const b=$('noG');b.hidden=!(m.skin||m.brick&&o.glue)||heat||row<m.rows.length;b.textContent=o.hideG?'Показати клей':'Сховати клей'};
const head=()=>{$('size').textContent=`51×${cm(o.L)}×${cm(m.H)} см`};
function show(){glueB();$('row').max=m.rows.length;$('row').value=row;$('prev').disabled=row<=1;$('next').disabled=row>=m.rows.length;draw3d();plan()}
const stop=()=>{clearInterval(timer);timer=0;$('play').textContent='▶ Показати всі'};
const go=r=>{stop();row=Math.max(1,Math.min(m.rows.length,r));show()};
function go2(t){stop();tab=t;$('tabs').hidden=!o.done;$('footP').hidden=t!=='pick';$('footR').hidden=t!=='rows';$('foot').hidden=t!=='pick'&&t!=='rows';for(const b of $('tabs').children){const on=b.dataset.t===t;b.setAttribute('aria-pressed',on);$('t-'+b.dataset.t).hidden=!on}
  if(t==='rows'){if(smoke||showWeak||cut||heat){smoke=showWeak=cut=heat=false}row=1}else row=m.rows.length;if(t!=='chk')showWeak=false;if(t==='pick')ask();sync();checks()}
for(const b of $('tabs').children)b.onclick=()=>go2(b.dataset.t);
if(KURS){$('ur').innerHTML=UR.map((t,u)=>u>1?`<button data-u="${u}"><b>Урок ${u}</b>${t}</button>`:'').join('');
  for(const b of $('ur').children)b.onclick=()=>toU(+b.dataset.u);
  $('film').onclick=()=>{Object.assign(o,FILM,{edge:8,tops:2,door:'razom',mat:'fire',clean:'both',chim:'pipe',glue:false,skin:'no',hideG:false});q=0;ch();toast('Це знову грубка з відео')}}
function toU(u){if(u===1)return go2('mat');if(u>9)return go2('chk');if(tab!=='rows')go2('rows');for(let r=1;r<=m.rows.length;r++)if(urok(r)===u)return go(r)}
$('row').oninput=e=>go(+e.target.value);$('prev').onclick=()=>go(row-1);$('next').onclick=()=>go(row+1);
for(const b of $('fuel').querySelectorAll('button'))b.onclick=()=>{o.fuel=b.dataset.f;sync();checks()};
$('pipe').oninput=e=>{o.pipe=+e.target.value;calc()};
$('cut').onclick=()=>{cut=!cut;sync()};
$('heat').onclick=()=>{heat=!heat;if(heat){smoke=showWeak=false;stop();row=m.rows.length}sync()};
ctl.addEventListener('start',()=>$('turn').hidden=true);
// сховати клей лише в 3D, у матеріалах він лишається
$('noG').onclick=()=>{o.hideG=!o.hideG;sync();if(tab==='pick')ask();toast(o.hideG?'Клей сховано. У матеріалах він лишився':'Клей видно')};
$('smoke').onclick=()=>{smoke=!smoke;heat=false;if(smoke){stop();row=m.rows.length}sync()};
function sync(){glueB();$('cut').setAttribute('aria-pressed',cut);$('smoke').setAttribute('aria-pressed',smoke);$('heat').setAttribute('aria-pressed',heat);$('heatL').hidden=!heat;$('fuel').hidden=!smoke;for(const b of $('fuel').querySelectorAll('button'))b.setAttribute('aria-pressed',b.dataset.f===o.fuel);$('fuelN').textContent=o.fuel==='coal'&&!m.brick?'Сендвіч-труба не для вугілля (ДБН). Для вугілля димар із цегли.':'Температури приблизні: залежить від дров, тяги й того, як довго палиш.';show();view()}
$('play').onclick=()=>{
  if(timer)return stop();if(row>=m.rows.length)row=0;$('play').textContent='⏸ Пауза';
  const step=()=>{row++;show();if(row>=m.rows.length)stop()};step();timer=setInterval(step,900);
};
let tt;const toast=t=>{const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),2200)};
let own=false; // текст змінили руками, більше не перезаписуємо
function mkMsg(){
  if(own)return;const d={razom:'високі, топка й піддувало разом',okremo:'топкові й піддувало окремо',sklo:'зі склом'}[o.door];
  $('msg').value=`Ваша грубка: ширина 51, довжина ${cm(o.L)}, висота ${cm(m.H)} см\nДверцята: ${d}\nКомин: ${!o.cx?'спереду, над дверцятами':o.cx>o.L*.66?'ззаду':'посередині'}${m.cy<200?', ліворуч':m.cy>310?', праворуч':''}, ${m.brick?m.thick?'із цегли, стінка 12 см':'із цегли':'сендвіч-труба'}${m.brick&&o.glue?', стягнутий клеєм і сіткою на '+mt(gh()):''}${m.skin?'\nГрубка обтягнута клеєм і сіткою у 2 шари':''}\nВага: приблизно ${n.kg} кг, потрібна міцна основа\n\nМатеріали`+'\n'+list.map(([a,q,u])=>!u?`\n${a}:`:`• ${a}: ${String(q).replace('.',',')} ${u}`).join('\n');
}
$('msg').oninput=()=>{own=true;$('msg0').hidden=false};
$('msg0').onclick=()=>{own=false;$('msg0').hidden=true;mkMsg()};
$('copy').onclick=async()=>{
  const text=$('msg').value;
  if(navigator.share){try{await navigator.share({text});return}catch(e){if(e.name==='AbortError')return}}
  navigator.clipboard.writeText(text).then(()=>toast('Скопійовано. Встав у Viber.'),()=>toast('Не вдалося, скопіюй текст руками'));
};
$('pipe').value=o.pipe;fit();head();calc();show();view();{const u=KURS&&+new URLSearchParams(location.search).get('urok');go2(KURS?'rows':'pick');if(u)toU(u)}
})();
