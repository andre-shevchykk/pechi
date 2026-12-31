/* Грубка 3D: показ порядовки з model.js. Світ: Z до глядача = дверцята, X = ширина. */
(()=>{
const {build,count,B,E,CY1}=Grubka,$=s=>document.getElementById(s);
const VIDEO='https://www.youtube.com/watch?v=npYafPAM3C0&t=';
const o={L:1100,edge:8,pairs:3,door:'razom',mat:'top'};
let m=build(o),row=m.rows.length,cut=false,smoke=false,timer=0;
const cm=v=>String(Math.round(v/10)).replace('.',',');

/* ---------- 3D ---------- */
const box=$('view'),scene=new THREE.Scene();scene.background=new THREE.Color('#f4efea');
const cam=new THREE.PerspectiveCamera(35,1,10,30000);
const ren=new THREE.WebGLRenderer({antialias:true});ren.setPixelRatio(Math.min(devicePixelRatio,2));box.prepend(ren.domElement);
const ctl=new OrbitControls(cam,ren.domElement);ctl.enablePan=false;ctl.minDistance=900;ctl.maxDistance=12000;ctl.maxPolarAngle=Math.PI*.52;
scene.add(new THREE.HemisphereLight('#ffffff','#8a7a6c',2.1));
const sun=new THREE.DirectionalLight('#fff3e0',1.6);sun.position.set(-1800,3000,2600);scene.add(sun);
const floor=new THREE.Mesh(new THREE.BoxGeometry(1700,20,2300),new THREE.MeshLambertMaterial({color:'#d9cfc4'}));floor.position.y=-11;scene.add(floor);
const group=new THREE.Group();scene.add(group);
const edgeMat=new THREE.LineBasicMaterial({color:'#4a2a1a',transparent:true,opacity:.5});
const mats={},mat=(c,op)=>mats[c+op]||(mats[c+op]=new THREE.MeshLambertMaterial({color:c,transparent:!!op,opacity:op||1}));
const CLIP=CY1+4; // розріз: знімаємо ближню половину разом із середньою стінкою
const P=(x,y,z)=>new THREE.Vector3(y-B/2,z,m.L/2-x);
const shade=c=>'#'+new THREE.Color(c).multiplyScalar(.42).getHexString();
function cube(x,y,z,dx,dy,dz,color,op){
  const far=cut&&y>B-E-30; // у розрізі задня стінка темніша, щоб було видно канали
  if(cut){if(y+dy<=CLIP)return;if(y<CLIP){dy-=CLIP-y;y=CLIP}}
  const g=new THREE.BoxGeometry(dy,dz,dx),q=new THREE.Mesh(g,mat(far?shade(color):color,op));q.position.copy(P(x+dx/2,y+dy/2,z+dz/2));
  q.add(new THREE.LineSegments(new THREE.EdgesGeometry(g),edgeMat));group.add(q);
}
const FIRE=['#d9b36c','#cfa75f','#e2c07f'],RED=['#b5482c','#a8402a','#bf5636'],DK='#333336',LT='#c9c9c9';
function iron(i){
  const door=(y0,y1,z0,z1)=>{cube(-22,y0,z0,22,y1-y0,z1-z0,DK);cube(-34,y0+18,z0+16,12,y1-y0-36,z1-z0-32,'#48484c');cube(-48,y0+24,(z0+z1)/2-8,14,40,16,LT)};
  if(i.n==='door2'){const h=i.z1-i.z0;cube(-14,115,i.z0,14,280,h,DK);door(130,380,i.z0+8,i.z0+140);door(130,380,i.z0+215,i.z1-8)}
  else if(i.n==='ash'||i.n==='fdoor')door(115,395,i.z0,i.z1);
  else if(i.n==='glass'){cube(-22,105,i.z0,22,300,i.z1-i.z0,DK);cube(-26,140,i.z0+35,6,230,i.z1-i.z0-70,'#ff9a3c',.75);cube(-48,370,i.z0+90,20,14,110,LT)}
  else if(i.n==='grate')for(let y=i.y0;y<i.y1;y+=32)cube(i.x0,y,i.z0,i.x1-i.x0,16,i.z1-i.z0,DK);
  else if(i.n==='mortar')cube(i.x0,i.y0,i.z0,i.x1-i.x0,i.y1-i.y0,i.z1-i.z0,'#b7ab8f');
  else if(i.n==='pipe'){const g=new THREE.CylinderGeometry(i.d/2,i.d/2,i.z1-i.z0,28,1,true),q=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:'#b9bcc0',side:THREE.DoubleSide}));q.position.copy(P(i.x,i.y,(i.z0+i.z1)/2));group.add(q)}
  else cube(i.x0,i.y0,i.z0,i.x1-i.x0,i.y1-i.y0,i.z1-i.z0,DK);
}
let curves=[],puffs=[];
function draw3d(){
  for(const q of [...group.children]){q.traverse(k=>k.geometry&&k.geometry.dispose());group.remove(q)}
  curves=[];puffs=[];
  m.rows.slice(0,row).forEach((R,ri)=>{
    const now=ri===row-1&&row<m.rows.length;
    R.b.forEach((b,i)=>cube(b.x,b.y,b.z,b.dx,b.dy,b.dz,now?(b.fire?'#ffd978':'#ef6a3f'):(b.fire?FIRE:RED)[(i*7+ri*2)%3]));
    R.iron.forEach(iron);
    if(ri>=row-2)for(const [a,b,c,d] of R.wire)cube(Math.min(a,c)-2,Math.min(b,d)-2,R.z+121,Math.abs(c-a)+4,Math.abs(d-b)+4,5,'#8d9299');
  });
  if(smoke)drawSmoke();
}
function drawSmoke(){
  const z=m.zones,mid=q=>(q.a+q.b)/2,ups=z.filter((q,i)=>q.dir>0&&i>0),dn=z.filter(q=>q.dir<0),zb=m.zOf(m.first)+130,zt=m.zOf(m.last)+30,av=a=>a.reduce((s,q)=>s+mid(q),0)/a.length;
  const f=mid(z[0]),lanes=cut?[366]:[144,366];
  for(const y of lanes)ups.forEach((u,ui)=>{const d=dn[Math.min(dn.length-1,dn.length-1-ui)<0?0:dn.length-1-ui]||dn[0];
    const c=new THREE.CatmullRomCurve3([P(260,y,430),P(mid(u)-60,y,600),P(mid(u),y,820),P(mid(u),y,zt-140),P(mid(u)-50,y,zt),P(mid(d)+50,y,zt),P(mid(d),y,zt-140),P(mid(d),y,zb+110),P(mid(d)-50,y,zb-20),P(f+40,y,zb-20),P(f,y,zb+130),P(f,y,zt),P(195,(y+255)/2,m.H+40),P(195,255,m.H+800)],false,'catmullrom',.25);
    curves.push(c);group.add(new THREE.Mesh(new THREE.TubeGeometry(c,160,11,8),new THREE.MeshBasicMaterial({color:'#8fc4ff',transparent:true,opacity:.6})));
    for(let i=0;i<20;i++){const q=new THREE.Mesh(new THREE.SphereGeometry(27,12,10),new THREE.MeshBasicMaterial());q.userData={t:i/20,c};group.add(q);puffs.push(q)}});
}
let last=performance.now();
ren.setAnimationLoop(now=>{
  const dt=Math.min(.05,(now-last)/1000);last=now;
  for(const q of puffs){const u=q.userData;u.t=(u.t+dt*.07)%1;q.position.copy(u.c.getPointAt(u.t));q.material.color.set(u.t<.25?'#ff6a1a':u.t<.6?'#ffc08a':'#e4e8ec')}
  ctl.update();ren.render(scene,cam);
});
function view(){
  const h=m.top+300,a=cam.aspect,d=Math.max(h*1.75,1750/a*1.5);
  ctl.target.set(0,h*.45,0);cut?cam.position.set(-d*.93,h*.55+d*.12,d*.34):cam.position.set(-d*.62,h*.5+d*.22,d*.76);ctl.update();
}
const fit=()=>{const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;ren.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()};
new ResizeObserver(fit).observe(box);

/* ---------- план ряду ---------- */
function plan(){
  const R=m.rows[row-1],S=m.L;let s=`<svg viewBox="-60 -20 ${S+80} ${B+40}" role="img" aria-label="План ряду ${row}"><rect width="${S}" height="${B}" fill="${R.kind.startsWith('комин')?'#efe8e1':'#4a423c'}"/>`;
  const seen=R.b.filter(b=>b.dz===120||!R.b.some(q=>q!==b&&q.z>b.z&&q.x<b.x+b.dx&&b.x<q.x+q.dx&&q.y<b.y+b.dy&&b.y<q.y+q.dy));
  for(const b of seen){s+=`<rect x="${b.x}" y="${b.y}" width="${b.dx}" height="${b.dy}" rx="4" fill="${b.fire?'#d9b36c':'#c0563a'}" stroke="#3a2015" stroke-width="3"/>`;
    if(b.cut){const v=b.dx<b.dy,X=b.x+b.dx/2,Y=b.y+b.dy/2,l=b.len>=249?Math.min(b.dx,b.dy):b.len;s+=`<text x="${X}" y="${Y+13}" font-size="38" text-anchor="middle" fill="${b.fire?'#1d1a18':'#fff'}" font-family="system-ui,sans-serif"${v?` transform="rotate(-90 ${X} ${Y})"`:''}>${cm(l)}</text>`}}
  for(const i of R.iron){
    if(i.n==='grate')for(let y=i.y0;y<i.y1;y+=32)s+=`<rect x="${i.x0}" y="${y}" width="${i.x1-i.x0}" height="16" fill="#9aa0a6"/>`;
    else if(i.n==='angle')s+=`<rect x="${i.x0}" y="${i.y0}" width="${i.x1-i.x0}" height="${i.y1-i.y0}" fill="none" stroke="#111" stroke-width="5" stroke-dasharray="16 10"/>`;
    else if(i.n==='damper')s+=`<rect x="${Math.max(-55,i.x0)}" y="${i.y0}" width="${i.x1-Math.max(-55,i.x0)}" height="${i.y1-i.y0}" fill="#333" opacity=".8"/>`;
    else if(i.n==='pipe')s+=`<circle cx="${i.x}" cy="${i.y}" r="${i.d/2}" fill="none" stroke="#7a7f85" stroke-width="10"/>`;
  }
  if(row>=3&&row<=9)s+=`<rect x="-36" y="118" width="32" height="274" fill="${row===5&&o.door!=='razom'?'none':'#333'}"/>`;
  for(const [a,b,c,d] of R.wire)s+=`<path d="M${a} ${b}L${c} ${d}" stroke="#e9edf0" stroke-width="9"/><path d="M${a} ${b}L${c} ${d}" stroke="#6d747b" stroke-width="5"/>`;
  $('plan').innerHTML=s+'</svg>';
  const cutN=R.b.filter(b=>b.cut).length;
  $('rowN').textContent=`Ряд ${row} з ${m.rows.length}`;$('kind').textContent=R.kind;
  $('todo').innerHTML=R.todo.map(t=>`<li>${t}</li>`).join('');
  $('rowInfo').textContent=`${R.b.every(b=>b.fire)?'Вогнетривка':'Червона'}: цілих ${R.b.length-cutN}, різаних ${cutN}.`;
  $('vid').hidden=R.vid==null;$('vid').href=VIDEO+R.vid+'s';$('vid').textContent=`▶ Цей крок у відео (${Math.floor(R.vid/60)}:${String(R.vid%60).padStart(2,'0')})`;
}

/* ---------- матеріали ---------- */
let list=[];
function calc(){
  const n=count(m),up=(v,s)=>Math.ceil(v/s)*s,all=n.fire.need+n.red.need,comb=o.door==='razom';
  list=[['Цегла вогнетривка',up(n.fire.need*1.05,5),'шт'],['Цегла червона',up(n.red.need*1.05,5),'шт'],['Мертель',Math.ceil(7*all/350),'мішків'],
    ['Дріт 2 мм',up(n.wire+5,5),'м'],['Кутник 40 мм',1,'м'],['Рушта',1,'шт'],
    ...(comb?[['Дверцята разом із піддувалом, 25×50 см',1,'шт']]:[[o.door==='sklo'?'Дверцята зі склом':'Дверцята топкові',1,'шт'],['Дверцята піддувала',1,'шт']]),
    ['Шибер',1,'шт'],['Труба 150, нержавійка',4,'м']].filter(r=>r[1]);
  $('mat').innerHTML=list.map(([a,q,u])=>`<tr><td>${a}</td><td>${q} ${u}</td></tr>`).join('');
  $('detail').textContent=`Без запасу виходить ${all} цеглин: різані куски розкладені по цілих. У списку +5%. Мертель узято з норми нашої таблиці. Труба як на вашій грубці.`;
}

/* ---------- керування ---------- */
function show(){$('row').max=m.rows.length;$('row').value=row;$('prev').disabled=row<=1;$('next').disabled=row>=m.rows.length;draw3d();plan()}
function all(){
  if(o.L<1000)o.pairs=3;
  m=build(o);row=m.rows.length;
  $('lN').textContent=cm(o.L)+' см';$('hN').textContent=`${cm(m.H)} см без комина`;$('size').textContent=`51×${cm(o.L)}×${cm(m.H)} см`;
  for(const [id,k] of [['door','door'],['pairs','pairs'],['mat0','mat']])for(const b of $(id).children){b.setAttribute('aria-pressed',b.dataset.v===String(o[k]));if(id==='pairs')b.disabled=b.dataset.v==='5'&&o.L<1000}
  const arrow=d=>d>0?'↑':'↓';
  $('chan').textContent=`Від дверцят: ${m.chan.map((c,i)=>`${arrow(c.dir)}${i?'':' у комин'} ${cm(c.l)}×${cm(c.w)} см`).join(', ')}. Кожен канал подвійний.${o.L<1000?' 5 пар стають від довжини 100 см.':''}`;
  calc();show();
}
const stop=()=>{clearInterval(timer);timer=0;$('play').textContent='▶ Скласти'};
const go=r=>{stop();row=Math.max(1,Math.min(m.rows.length,r));show()};
$('row').oninput=e=>go(+e.target.value);$('prev').onclick=()=>go(row-1);$('next').onclick=()=>go(row+1);
$('len').oninput=e=>{stop();o.L=+e.target.value;all();view()};
$('h').oninput=e=>{stop();o.edge=+e.target.value;all();view()};
for(const [id,k] of [['door','door'],['pairs','pairs'],['mat0','mat']])$(id).onclick=e=>{const v=e.target.dataset.v;if(!v)return;stop();o[k]=k==='pairs'?+v:v;all()};
$('cut').onclick=()=>{cut=!cut;if(!cut)smoke=false;sync()};
$('smoke').onclick=()=>{smoke=!smoke;if(smoke){stop();cut=true;row=m.rows.length}sync()};
function sync(){$('cut').setAttribute('aria-pressed',cut);$('smoke').setAttribute('aria-pressed',smoke);show();view()}
$('play').onclick=()=>{
  if(timer)return stop();if(row>=m.rows.length)row=0;$('play').textContent='⏸ Пауза';
  const step=()=>{row++;show();if(row>=m.rows.length)stop()};step();timer=setInterval(step,900);
};
let tt;const toast=t=>{const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),2200)};
$('copy').onclick=()=>{
  const t=`Грубка 51×${cm(o.L)}×${cm(m.H)} см, матеріали:\n`+list.map(([a,q,u])=>`• ${a}: ${q} ${u}`).join('\n');
  navigator.clipboard.writeText(t).then(()=>toast('Скопійовано'),()=>toast('Не вдалося скопіювати'));
};
fit();all();view();
})();
