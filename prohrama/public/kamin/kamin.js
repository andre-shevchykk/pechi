/* Камін 3D: показ порядовки з model.js. Світ: Z до глядача = перед, X = ширина. */
(()=>{
const {build,count,weak,T}=Kamin,$=s=>document.getElementById(s);
const o={W:900,D:640,H:2700,back:'brick',kind:'right',fw:650,fh:500,fd:400,base:7,glen:500,gtop:6,dia:200,out:200,off:'no',pipe:5,mat:'fire',done:false};
try{const s=JSON.parse(localStorage.getItem('kamin1')||'{}');for(const k in o)if(typeof s[k]===typeof o[k])o[k]=s[k]}catch{}
const keep=()=>{try{localStorage.setItem('kamin1',JSON.stringify(o))}catch{}};
let m=build(o),row=m.rows.length,cut=false,air=false,showWeak=false,timer=0,tab='pick',q=0;
const cm=v=>String(Math.round(v/10)).replace('.',','),mt=v=>String(Math.round(v*10)/10).replace('.',',');

/* ---------- 3D ---------- */
const box=$('view'),scene=new THREE.Scene();scene.background=new THREE.Color('#f4efea');
const cam=new THREE.PerspectiveCamera(35,1,10,30000);
const ren=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});ren.setPixelRatio(Math.min(devicePixelRatio,2));box.prepend(ren.domElement);
const ctl=new OrbitControls(cam,ren.domElement);ctl.enablePan=false;ctl.minDistance=900;ctl.maxDistance=14000;ctl.maxPolarAngle=Math.PI*.52;
scene.add(new THREE.HemisphereLight('#ffffff','#8a7a6c',2.1));
const sun=new THREE.DirectionalLight('#fff3e0',1.6);sun.position.set(-1800,3000,2600);scene.add(sun);
const floor=new THREE.Mesh(new THREE.BoxGeometry(2000,20,1800),new THREE.MeshLambertMaterial({color:'#d9cfc4'}));floor.position.y=-11;scene.add(floor);
const group=new THREE.Group();scene.add(group);
const edgeMat=new THREE.LineBasicMaterial({color:'#4a2a1a',transparent:true,opacity:.5});
const mats={},mat=(c,op)=>mats[c+op]||(mats[c+op]=new THREE.MeshLambertMaterial({color:c,transparent:!!op,opacity:op||1,depthWrite:!op}));
const P=(x,y,z)=>new THREE.Vector3(y-m.W/2,z,m.D/2-x);
function cube(x,y,z,dx,dy,dz,color,op){
  const g=new THREE.BoxGeometry(dy,dz,dx),k=new THREE.Mesh(g,mat(color,op));k.position.copy(P(x+dx/2,y+dy/2,z+dz/2));
  if(!op||op>.3)k.add(new THREE.LineSegments(new THREE.EdgesGeometry(g),edgeMat));group.add(k);
}
const FIRE=['#e6d3ac','#d9c08e','#efe0bd'],RED=['#b5482c','#a8402a','#bf5636'],DK='#333336';
function tube(pts,r,color,op){group.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,false,'catmullrom',.15),80,r,16),new THREE.MeshLambertMaterial({color,transparent:!!op,opacity:op||1})))}
function insert(){
  const b=m.box,z=b.z,k=o.kind,mir=k==='left',Y=(y,dy)=>mir?m.W-y-dy:y;
  const c=(x,y,zz,dx,dy,dz,col,op)=>cube(x,Y(y,dy),zz,dx,dy,dz,col,op);
  c(b.x+40,b.y,z,b.dx-40,b.dy,b.dz,'#26262a');
  const fy=m.fy0+5,fw=m.face-10,h=o.fh;
  c(-12,fy,z,30,fw,60,DK);c(-12,fy,z+h-90,30,fw,90,DK);c(-12,fy,z+60,30,45,h-150,DK);
  if(m.corner){c(-2,fy+45,z+60,8,fw-45,h-150,'#ff9a3c',.55);c(6,m.W-8,z+60,m.side-6,8,h-150,'#ff9a3c',.55);
    c(-12,m.W-12,z,m.side+12,24,60,DK);c(-12,m.W-12,z+h-90,m.side+12,24,90,DK);c(m.side-40,m.W-12,z+60,40,24,h-150,DK)}
  else{c(-2,fy+45,z+60,8,fw-90,h-150,'#ff9a3c',.55);c(-12,fy+fw-45,z+60,30,45,h-150,DK)}
  for(let i=0;i<5;i++)c(40,fy+90+i*(fw-200)/4,z+65,14,40,90+(i%2)*80,i%2?'#ffd23c':'#ff6a14');
}
function draw3d(){
  for(const k of [...group.children]){k.traverse(a=>{if(a.geometry)a.geometry.dispose()});group.remove(k)}
  const mir=o.kind==='left',Y=(y,dy)=>mir?m.W-y-dy:y,see=cut||air,full=row===m.rows.length;
  if(!m.back)for(let l=0;l<2;l++)cube(m.D+l*32,-100,0,30,m.W+200,Math.min(m.H,m.zOf(row)+75),l?'#b9b27a':'#cfd3d6');
  m.rows.slice(0,row).forEach((R,ri)=>{
    const now=ri===row-1&&!full;
    R.b.forEach((b,i)=>{
      const front=b.w==='f'||b.w===(mir?'r':'l'); // «Всередину»: перед і ліва стінка прозорі
      const ghost=see&&front;
      cube(b.x,Y(b.y,b.dy),b.z,b.dx,b.dy,b.dz,now?(b.fire?'#ffc94a':'#ef6a3f'):(b.fire?FIRE:RED)[(i*7+ri*2)%3],ghost?.12:0)});
    for(const i of R.iron){
      if(i.n==='angle')cube(i.x0,Y(i.y0,i.y1-i.y0),i.z0,i.x1-i.x0,i.y1-i.y0,8,DK);
      else if(i.n==='stand'){const b=m.box;for(const dx of [40,b.dx-70])for(const dy of [20,b.dy-50])cube(b.x+dx,Y(b.y+dy,30),0,30,30,m.base-40,'#55585e');for(const dx of [40,b.dx-70])cube(b.x+dx,Y(b.y,b.dy),i.z0,30,b.dy,40,'#55585e')}
    }
  });
  if(row>=m.rb){
    insert();
    const p=m.pipe,py=y=>mir?m.W-y:y;
    if(row>=m.after){const dz=p.z1-p.z0;tube([P(p.x0,py(p.y0),p.z0),P(p.x0,py(p.y0),p.z0+dz*.15),P(p.x1,py(p.y1),p.z0+dz*.55),P(p.x1,py(p.y1),Math.min(p.z1,m.zOf(row)+200))],p.d/2,'#222226',see?.9:0)}
    if(row>m.gt){cube(T+4,T+4,p.z1-30,m.D-(m.back?2*T:T)-8,m.W-2*T-8,30,'#c4c6c8',see?.55:0)}
    if(full){const g=new THREE.CylinderGeometry(p.d/2+50,p.d/2+50,p.z2+450-p.z1,32,1,true),k=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:'#c3c7cc',side:THREE.DoubleSide}));k.position.copy(P(p.x1,py(p.y1),(p.z1+p.z2+450)/2));group.add(k)}
  }
  /* решітки */
  for(const r of [m.gb,m.gt])if(row>r){const z=m.zOf(r);cube(-6,Y(m.gy0,m.glen),z,10,m.glen,65,'#17171a');for(let y=m.gy0+15;y<m.gy1-20;y+=34)cube(-10,Y(y,14),z+12,4,14,41,'#55555a');
    if(m.gside)cube(-6,Y(m.W-4,10),z,m.gside+6,10,65,'#17171a')}
  if(showWeak)for(const w of weak(m)){if(w.r>row)continue;const y=w.w==='f'||w.w==='k';cube(y?(w.w==='f'?-10:m.D):w.pos-10,Y(y?w.pos-10:w.w==='l'?-10:m.W,y?20:10),w.z-75,y?10:20,y?20:10,140,'#ff1e00')}
  if(air&&full){const py=y=>mir?m.W-y:y,gy=(m.gy0+m.gy1)/2,zb=m.zOf(m.gb)+32,zt=m.zOf(m.gt)+32,cy=m.box.y+m.box.dy/2,bk=m.D-(m.back?T:0)-Math.max(30,m.gapBack/2);
    for(const s of [-1,1]){const y=cy+s*m.box.dy*.28,g=gy+s*m.glen*.25;
      tube([P(-350,py(g),zb),P(80,py(g),zb),P(bk,py(y),zb+60),P(bk,py(y),m.base+150)],14,'#2f7fe0');
      tube([P(bk,py(y),m.base+150),P(bk,py(y),m.base+o.fh+150),P(m.D*.35,py(g),zt-200),P(80,py(g),zt),P(-350,py(g),zt)],14,'#e4432a')}}
}
function view(){
  const h=o.H+250,a=cam.aspect,d=Math.max(h*2.05,1900/a*1.5);
  ctl.target.set(0,h*.45,0);const s=o.kind==='left'?-1:1;cam.position.set((cut||air?-1:1)*s*d*.52,h*.5+d*.16,d*.84);ctl.update();
}
const fit=()=>{const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;ren.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()};
new ResizeObserver(fit).observe(box);
ren.setAnimationLoop(()=>{ctl.update();ren.render(scene,cam)});

/* ---------- план ряду ---------- */
function plan(){
  const R=m.rows[row-1],S=m.D,B=m.W,mir=o.kind==='left',Y=(y,dy)=>mir?B-y-dy:y;
  let s=`<svg viewBox="-80 -40 ${S+160} ${B+80}" role="img" aria-label="План ряду ${row}" style="max-height:60vh"><rect width="${S}" height="${B}" fill="#efe8e1"/>`;
  if(!m.back)s+=`<rect x="${S}" y="-20" width="60" height="${B+40}" fill="#b9b27a"/>`;
  if(row>=m.rb&&row<m.after){const b=m.box;s+=`<rect x="${b.x}" y="${Y(b.y,b.dy)}" width="${b.dx}" height="${b.dy}" fill="#3a3a3f"/><text x="${b.x+b.dx/2}" y="${Y(b.y,b.dy)+b.dy/2+14}" font-size="42" fill="#fff" text-anchor="middle" font-family="system-ui,sans-serif">топка</text>`}
  for(const b of R.b){const y=Y(b.y,b.dy);s+=`<rect x="${b.x}" y="${y}" width="${b.dx}" height="${b.dy}" rx="4" fill="${b.fire?'#d9b36c':'#c0563a'}" stroke="#3a2015" stroke-width="3"/>`;
    if(b.cut){const v=b.dx<b.dy,X=b.x+b.dx/2,Yy=y+b.dy/2;s+=`<text x="${X}" y="${Yy+14}" font-size="40" text-anchor="middle" fill="${b.fire?'#1d1a18':'#fff'}" font-family="system-ui,sans-serif"${v?` transform="rotate(-90 ${X} ${Yy})"`:''}>${cm(b.len)}</text>`}}
  for(const i of R.iron)if(i.n==='angle')s+=`<rect x="${i.x0}" y="${Y(i.y0,i.y1-i.y0)}" width="${i.x1-i.x0}" height="${i.y1-i.y0}" fill="none" stroke="#111" stroke-width="6" stroke-dasharray="18 10"/>`;
  if(row>=m.after&&row<=m.gt){const p=m.pipe,t=row>m.after+m.nd?1:.5,x=p.x0+(p.x1-p.x0)*t,y=p.y0+(p.y1-p.y0)*t;s+=`<circle cx="${x}" cy="${mir?B-y:y}" r="${p.d/2}" fill="none" stroke="#222" stroke-width="12"/>`}
  $('plan').innerHTML=s+'</svg>';
  const n=R.b.filter(b=>b.cut).length;
  $('rowN').textContent=`Ряд ${row} з ${m.rows.length}`;$('kind').textContent=row>=m.rb&&row<m.after?'біля топки':row===m.gb||row===m.gt?'проріз решітки':R.kind;
  $('todo').innerHTML=R.todo.map(t=>`<li>${t}</li>`).join('');
  $('rowInfo').textContent=`Цегла ${R.b[0].fire?'вогнетривка':'червона'}: цілих ${R.b.length-n}, різаних ${n}.`;
}

/* ---------- матеріали ---------- */
let list=[],n;
const KIND={front:'пряме скло',right:'кутова, скло праворуч',left:'кутова, скло ліворуч'};
function calc(){
  n=count(m);const up=(v,s)=>Math.ceil(v/s-1e-9)*s,bf=up(n.fire.need*1.1,10),br=up(n.red.need*1.1,10),mer=Math.ceil(7*(n.fire.need+n.red.need)/350);
  const wool=m.back?0:Math.ceil((m.W+200)*o.H/1e6*2*10)/10,plate=Math.ceil((m.W-2*T)*(m.D-(m.back?2*T:T))/1e5)/10;
  const gr=o.kind==='front'?`${cm(m.glen)} см`:`кутова ${cm(m.glen)}+${cm(m.gside)} см`;
  list=[['Топка',1],[`Топка-вклад ${cm(o.fw)}×${cm(o.fh)}×${cm(o.fd)} см, ${KIND[o.kind]}`,1,'шт'],['Рама під топку (кутник, болти М12)',1,'шт'],
    ['Обкладка',1],['Цегла червона',br,'шт'],['Цегла вогнетривка',bf,'шт'],['Мертель 25 кг',mer,'міш.'],['Кутник',up(n.angle,.5),'м'],[`Решітка ${gr}`,2,'шт'],['Негорюча плита на перегородку',plate,'м²'],['Вата з фольгою 3 см на стіну, 2 шари',wool,'м²'],
    ['Димар',1],[`Труба чорна ${o.dia} мм у коробі`,mt((m.pipe.z1-m.pipe.z0)/1000),'м'],['Коліна 45°',o.off==='no'?0:2,'шт'],[`Сендвіч-труба ${o.dia} мм, вище перегородки`,mt(Math.max(1,o.pipe-(m.pipe.z1-m.pipe.z0)/1000)),'м']].filter(r=>r[1]);
  $('kBr').textContent=bf+br;$('kMe').textContent=mer;$('kKg').textContent='≈'+mt(n.kg/1000)+' т';
  $('mat').innerHTML=list.map(([a,k,u])=>!u?`<tr class="g"><td colspan="2">${a}</td></tr>`:`<tr><td>${a}</td><td>${String(k).replace('.',',')} ${u}</td></tr>`).join('');
  $('msg').value=`Ваш камін: ширина ${cm(m.W)}, глибина ${cm(m.D)}, висота ${cm(o.H)} см\n\nМатеріали`+'\n'+list.map(([a,k,u])=>!u?`\n${a}:`:`• ${a}: ${String(k).replace('.',',')} ${u}`).join('\n');
  checks();
}

/* ---------- перевірка ---------- */
function checks(){
  const w=weak(m),C=[],add=(k,t,d,b)=>C.push([k,t,d,b]);
  const over=o.fw-m.face,deep=m.gapBack<30,narrow=m.gapSide<30;
  if(over>0)add('no','Топка не влазить по ширині',`Рамка ${cm(o.fw)} см, а проріз виходить лише ${cm(m.face)} см. Зроби камін ширшим або візьми вужчу топку.`);
  add(deep||narrow?'no':'ask',deep||narrow?'Топці тісно в коробі':'Зазори для повітря',`Збоку ${cm(Math.max(0,m.gapSide))} см, ззаду ${cm(Math.max(0,m.gapBack))} см. ${deep||narrow?'Зроби камін ширшим чи глибшим. ':''}Корпус топки прийнято на 6 см вужчим за рамку, звір з паспортом.`);
  add('ask',`Проріз кожної решітки ${Math.round(m.grille)} см²`,'У паспорті топки написано, скільки см² треба внизу і вгорі. Решітка пропускає менше, ніж проріз, тому бери з запасом.');
  add(o.dia<o.out?'no':'ok',o.dia<o.out?'Труба вужча за вихід топки':'Труба не вужча за вихід топки',`Вихід топки ${o.out} мм, труба ${o.dia} мм. Звужувати не можна.`);
  add(o.pipe>=5?'ok':'no',o.pipe>=5?'Тяга: висоти вистачає':'Тяга: димар закороткий',`Від топки до верху труби ${mt(o.pipe)} м. Орієнтир від 5 м, точно скаже паспорт топки.`);
  add(w.length?'ask':'ok',w.length?`Шов над швом: ${w.length}`:'Шви перевʼязані',w.length?`Ряди ${[...new Set(w.map(x=>x.r))].join(', ')}. Там поклади дріт або зміни розмір на сантиметр-два.`:'Ніде шов не стоїть над швом.',w.length?1:0);
  if(m.corner)add('ask','Кут над склом висить','Його тримають тільки зварені кутники. Як саме кріпити на такій топці, має сказати майстер.');
  add('ask',`Вага обкладки приблизно ${n.kg} кг`,'Плюс топка й рама. Підлога чи основа мають це тримати.');
  add('ask','Дерево й пожежа',m.back?'Деревʼяну стіну, балки й стелю біля каміна та труби закрий негорючим. Трубу через стелю веди в коробі з базальтовою ватою.':'Стіну ззаду закрий ватою з фольгою у 2 шари по всій висоті. Трубу через стелю веди в коробі з базальтовою ватою.');
  add('ask','Датчик чадного газу','Постав у кімнаті з каміном. Топити лише сухими листяними дровами.');
  add('no','Порядовку ще не перевірив майстер','До цього за нею не класти.');
  $('checks').innerHTML=C.map(([k,t,d,b])=>`<div class="c ${k}"><b>${k==='ok'?'✓':k==='no'?'✕':'!'}</b><div><strong>${t}</strong><span>${d}</span>${b?`<br><button id="wk">${showWeak?'Сховати':'Показати на каміні'}</button>`:''}</div></div>`).join('');
  if($('wk'))$('wk').onclick=()=>{showWeak=!showWeak;cut=air=false;row=m.rows.length;sync();checks()};
}

/* ---------- вибір: одне питання на екрані ---------- */
const sl=(k,t,min,max,step,unit)=>`<label class="sl">${t} <b data-v="${k}">${show_(k,unit)}</b><input type="range" data-k="${k}" data-u="${unit}" min="${min}" max="${max}" step="${step}" value="${o[k]}"></label>`;
const show_=(k,u)=>u==='см'?cm(o[k])+' см':u==='м'?mt(o[k])+' м':u==='р'?`${o[k]} рядів, ${cm(o[k]*75)} см`:o[k]+' '+u;
const btn=(k,list,cls)=>`<div class="${cls} t0">${list.map(([v,t])=>`<button data-b="${k}" data-val="${v}" aria-pressed="${String(o[k])===String(v)}">${t}</button>`).join('')}</div>`;
const Q=[
  ['Який розмір каміна?',()=>sl('W','Ширина',640,1290,10,'см')+sl('D','Глибина',510,770,10,'см')+sl('H','Висота до стелі',2200,3300,50,'см')+'<h3>Що ззаду?</h3>'+btn('back',[['brick','Цегляна стінка'],['wall','Стіна з ватою']],'two')],
  ['Яка топка?',()=>'<p class="hint">Розміри бери з паспорта топки.</p>'+btn('kind',[['left','Кут ліворуч'],['front','Пряма'],['right','Кут праворуч']],'three')+sl('fw','Ширина рамки',450,1000,10,'см')+sl('fh','Висота',350,700,10,'см')+sl('fd','Глибина',300,550,10,'см')+'<h3>Вихід диму в паспорті, мм</h3>'+btn('out',[[150,'150'],[180,'180'],[200,'200']],'three')],
  ['Як високо топка?',()=>sl('base','Рядів під топкою',4,11,1,'р')],
  ['Де решітки?',()=>sl('glen','Довжина решіток',250,800,10,'см')+sl('gtop','Рядів над верхньою решіткою',3,12,1,'р')+'<p class="hint">Нижня решітка внизу, під топкою. Кутова топка має кутові решітки.</p>'],
  ['Яка труба?',()=>'<h3>Діаметр, мм</h3>'+btn('dia',[[150,'150'],[180,'180'],[200,'200']],'three')+'<h3>Куди вивести під стелею?</h3>'+btn('off',[['no','Прямо'],['back','Назад'],['left','Вліво'],['right','Вправо']],'four')+sl('pipe','Весь димар від топки',3,9,.5,'м')],
  ['Яка цегла?',()=>btn('mat',[['fire','Низ червона, вище вогнетривка'],['red','Уся червона']],'two')],
];
function ask(){
  const [t,h]=Q[q];$('q').textContent=t;$('stp').textContent=`Крок ${q+1} з ${Q.length}`;$('dots').innerHTML=Q.map((_,i)=>`<i class="${i<=q?'on':''}"></i>`).join('');$('a').innerHTML=h();
  for(const e of $('a').querySelectorAll('[data-k]'))e.oninput=()=>{o[e.dataset.k]=+e.value;$('a').querySelector(`[data-v="${e.dataset.k}"]`).textContent=show_(e.dataset.k,e.dataset.u);ch()};
  for(const b of $('a').querySelectorAll('[data-b]'))b.onclick=()=>{const k=b.dataset.b;o[k]=typeof o[k]==='number'?+b.dataset.val:b.dataset.val;ch();ask();view()};
  $('qb').disabled=q===0;$('qn').textContent=q===Q.length-1?'Готово ›':'Далі ›';
}
const head=()=>{$('size').textContent=`${cm(m.W)}×${cm(m.D)}×${cm(o.H)} см`};
function ch(){m=build(o);row=m.rows.length;keep();head();calc();show()}
$('qb').onclick=()=>{q--;ask();scrollTo(0,0)};$('qn').onclick=()=>{scrollTo(0,0);if(q<Q.length-1){q++;ask()}else{o.done=true;keep();go2('mat')}};

/* ---------- керування ---------- */
function show(){$('row').max=m.rows.length;$('row').value=row;$('prev').disabled=row<=1;$('next').disabled=row>=m.rows.length;draw3d();plan()}
const stop=()=>{clearInterval(timer);timer=0;$('play').textContent='▶ Показати всі'};
const go=r=>{stop();row=Math.max(1,Math.min(m.rows.length,r));show()};
function sync(){$('cut').setAttribute('aria-pressed',cut);$('air').setAttribute('aria-pressed',air);$('airN').hidden=!air;show();view()}
function go2(t){stop();tab=t;$('footP').hidden=t!=='pick';$('footR').hidden=t!=='rows';$('foot').hidden=t!=='pick'&&t!=='rows';for(const b of $('tabs').children){const on=b.dataset.t===t;b.setAttribute('aria-pressed',on);$('t-'+b.dataset.t).hidden=!on}
  showWeak=false;if(t==='rows'){cut=air=false;row=1}else row=m.rows.length;if(t==='pick')ask();sync();checks()}
for(const b of $('tabs').children)b.onclick=()=>go2(b.dataset.t);
$('row').oninput=e=>go(+e.target.value);$('prev').onclick=()=>go(row-1);$('next').onclick=()=>go(row+1);
$('cut').onclick=()=>{cut=!cut;air=false;if(cut){stop();row=m.rows.length}sync()};
$('air').onclick=()=>{air=!air;cut=false;if(air){stop();row=m.rows.length}sync()};
ctl.addEventListener('start',()=>$('turn').hidden=true);
$('play').onclick=()=>{if(timer)return stop();if(row>=m.rows.length)row=0;$('play').textContent='⏸ Пауза';const step=()=>{row++;show();if(row>=m.rows.length)stop()};step();timer=setInterval(step,600)};
let tt;const toast=t=>{const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),2200)};
$('copy').onclick=async()=>{const text=$('msg').value;
  if(navigator.share){try{await navigator.share({text});return}catch(e){if(e.name==='AbortError')return}}
  navigator.clipboard.writeText(text).then(()=>toast('Скопійовано. Встав у Viber.'),()=>toast('Не вдалося, скопіюй текст руками'));};
fit();head();calc();show();view();go2('pick');
})();
