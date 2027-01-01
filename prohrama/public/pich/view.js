/* Піч 3D: показ порядовки з model.js. Світ: Z до глядача = дверцята, X = ширина. */
(()=>{
const {build,count,LP,DP}=Pich,$=s=>document.getElementById(s);
const o={D:1030,cw:650,plate:'left',niche:true,mat:'in',ceil:2400};
try{const s=JSON.parse(localStorage.getItem('pich1')||'{}');for(const k in o)if(typeof s[k]===typeof o[k])o[k]=s[k]}catch{}
let m=build(o),row=m.rows.length,cut=false,smoke=false,timer=0,tab='pick';
const cm=v=>String(Math.round(v/10));
const Y=y=>m.mirror?m.W-y:y; // плита праворуч: дзеркально

/* ---------- 3D ---------- */
const box=$('view'),scene=new THREE.Scene();scene.background=new THREE.Color('#f4efea');
const cam=new THREE.PerspectiveCamera(35,1,10,40000);
const ren=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});ren.setPixelRatio(Math.min(devicePixelRatio,2));box.prepend(ren.domElement);
const ctl=new OrbitControls(cam,ren.domElement);ctl.enablePan=false;ctl.minDistance=1200;ctl.maxDistance=16000;ctl.maxPolarAngle=Math.PI*.52;
scene.add(new THREE.HemisphereLight('#ffffff','#8a7a6c',2.1));
const sun=new THREE.DirectionalLight('#fff3e0',1.6);sun.position.set(-1800,3000,2600);scene.add(sun);
const group=new THREE.Group();scene.add(group);
const edgeMat=new THREE.LineBasicMaterial({color:'#4a2a1a',transparent:true,opacity:.5});
const mats={},mat=(c,op)=>mats[c+op]||(mats[c+op]=new THREE.MeshLambertMaterial({color:c,transparent:!!op,opacity:op||1,depthWrite:!op}));
const P=(x,y,z)=>new THREE.Vector3(Y(y)-m.W/2,z,m.D/2-x);
const cutAt=()=>m.c; // розріз по середині дверцят камери: прибираємо половину з боку плити
function cube(x,y,z,dx,dy,dz,color,op,solid,rot){
  const ghost=smoke&&!cut&&!solid;if(ghost)op=.14;
  if(cut&&!solid){const k=cutAt();if(y+dy/2<k-40)return;if(y<k&&!rot){dy-=k-y;y=k}if(dy<4)return}
  const g=new THREE.BoxGeometry(dy,dz,dx),q=new THREE.Mesh(g,mat(color,op));q.position.copy(P(x+dx/2,y+dy/2,z+dz/2));
  if(rot)q.rotation.z=m.mirror?-rot:rot;
  if(!ghost)q.add(new THREE.LineSegments(new THREE.EdgesGeometry(g),edgeMat));group.add(q);
}
const FIRE=['#d9b36c','#cfa75f','#e2c07f'],RED=['#b9765a','#a8553d','#c99a78','#b5634a'],DK='#2f2f33';
function door(y0,y1,z0,z1){ // арочні чавунні дверцята
  const w=y1-y0,s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(w/2,z1-z0-w*.28);s.quadraticCurveTo(0,z1-z0+w*.12,-w/2,z1-z0-w*.28);s.closePath();
  const g=new THREE.ExtrudeGeometry(s,{depth:26,bevelEnabled:false}),q=new THREE.Mesh(g,mat(DK,smoke?.3:0));q.position.copy(P(0,(y0+y1)/2,z0));group.add(q);
  const h=new THREE.Mesh(new THREE.BoxGeometry(16,90,20),mat('#c9c9c9'));h.position.copy(P(-36,y1-60,z0+(z1-z0)*.42));group.add(h);
}
function iron(i){
  if(i.n==='odoor'||i.n==='pdoor'){if(!(cut&&(i.y0+i.y1)/2<cutAt()-40))door(i.y0,i.y1,i.z0,i.z1)}
  else if(i.n==='grate')for(let y=i.y0;y<i.y1;y+=32)cube(i.x0,y,i.z0,i.x1-i.x0,16,i.z1-i.z0,DK);
  else if(i.n==='plate'){cube(i.x0-12,i.y0-6,i.z0,i.x1-i.x0+24,i.y1-i.y0+12,i.z1-i.z0,'#55504c');
    if(!(cut&&i.y1<cutAt())){const g=new THREE.CylinderGeometry(120,120,6,32),q=new THREE.Mesh(g,mat('#26262a'));q.position.copy(P((i.x0+i.x1)/2,(i.y0+i.y1)/2,i.z1+4));group.add(q)}}
  else if(i.n==='form'){ // кружало
    const pts=[];for(let k=0;k<=24;k++){const a=-i.phi+2*i.phi*k/24;pts.push(new THREE.Vector2(i.Rad*Math.sin(a),i.rise-i.Rad+i.Rad*Math.cos(a)))}
    for(let x=i.x0+60;x<i.x1;x+=220){const g=new THREE.ExtrudeGeometry(new THREE.Shape(pts),{depth:25,bevelEnabled:false}),q=new THREE.Mesh(g,mat('#e7d7a8',.55));q.position.copy(P(x+25,i.c,i.z0));group.add(q)}}
  else cube(i.x0,i.y0,i.z0,i.x1-i.x0,i.y1-i.y0,i.z1-i.z0,DK);
}
let puffs=[];
function draw3d(){
  for(const q of [...group.children]){q.traverse(k=>k.geometry&&k.geometry.dispose());group.remove(q)}
  puffs=[];
  const fl=new THREE.Mesh(new THREE.BoxGeometry(m.W+500,20,m.D+700),mat('#d9cfc4'));fl.position.y=-11;group.add(fl);
  m.rows.slice(0,row).forEach((R,ri)=>{
    const now=ri===row-1&&row<m.rows.length;
    R.b.forEach((b,i)=>cube(b.x,b.y,b.z,b.dx,b.dy,b.dz,now?(b.fire?'#ffd978':'#ef6a3f'):(b.fire?FIRE:RED)[(i*7+ri*3)%(b.fire?3:4)],0,false,b.rot));
    R.iron.forEach(i=>{if(i.n!=='form'||now)iron(i)});
  });
  if(smoke)drawSmoke();
}
function drawSmoke(){
  const paths=[[[m.D*.6,m.c,900],[m.D*.5,m.c,1150],[420,m.c,m.top-260],[190,m.c,m.top-150],[190,m.c,m.top+250],[190,m.c,m.H+450]]];
  if(m.plate){const cy=LP+190;paths.push([[300,LP/2,520],[380,LP-80,640],[385,cy,780],[385,cy,m.top-200],[385,cy,m.top+120],[300,cy+150,m.top+250],[190,m.c-80,m.top+480],[190,m.c,m.H+450]])}
  for(const p of paths){const c=new THREE.CatmullRomCurve3(p.map(v=>P(...v)),false,'catmullrom',.25);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(c,160,14,8),new THREE.MeshBasicMaterial({color:'#5b9be0',transparent:true,opacity:.5})));
    for(let i=0;i<12;i++){const q=new THREE.Mesh(new THREE.SphereGeometry(30,12,10),new THREE.MeshBasicMaterial());q.userData={t:i/12,c};group.add(q);puffs.push(q)}}
  tint();
}
const tint=()=>{for(const p of puffs){const u=p.userData;p.position.copy(u.c.getPointAt(u.t));p.material.color.set(u.t<.3?'#ff5a14':u.t<.6?'#e08a4a':'#66727f')}};
let last=performance.now();
ren.setAnimationLoop(now=>{const dt=Math.min(.05,(now-last)/1000);last=now;for(const q of puffs)q.userData.t=(q.userData.t+dt*.08)%1;tint();ctl.update();ren.render(scene,cam)});
function view(){
  const h=m.H+150,a=cam.aspect,d=Math.max(h*2.15,(m.W+m.D*.7)/a*1.7);
  ctl.target.set(0,h*.43,0);const side=(m.mirror?1:-1);
  cut?cam.position.set(side*d*.62,h*.55+d*.14,d*.74):cam.position.set(side*d*.42,h*.5+d*.18,d*.88);ctl.update();
}
const fit=()=>{const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;ren.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()};
new ResizeObserver(()=>{fit();view()}).observe(box);

/* ---------- план ряду ---------- */
function plan(){
  const R=m.rows[row-1],W=m.W,D=m.D;let s=`<svg viewBox="-20 -20 ${W+40} ${D+70}" role="img" aria-label="План ряду ${row}">`;
  // по горизонталі ширина, дверцята внизу
  const rc=(x,y,dx,dy,f,extra='')=>`<rect x="${m.mirror?W-y-dy:y}" y="${D-x-dx}" width="${dy}" height="${dx}" fill="${f}" ${extra}/>`;
  if(m.plate)s+=rc(0,0,DP,LP,'#efe8e1');
  s+=rc(0,m.X0,D,W-m.X0,'#efe8e1');
  if(R.kind.startsWith('склеп'))for(const p of m.rows[row-2].b)s+=rc(p.x,p.y,p.dx,p.dy,'#d8cdc2','stroke="#a99" stroke-width="3"');
  for(const b of R.b){const y=b.y,dy=b.dy;s+=rc(b.x,y,b.dx,dy,b.fire?'#d9b36c':'#c0563a','stroke="#3a2015" stroke-width="4" rx="4"');
    if(b.cut&&!b.arch){const v=dy<b.dx,X=(m.mirror?W-y-dy:y)+dy/2,Yc=D-b.x-b.dx/2,l=b.len>=249?Math.min(b.dx,b.dy):b.len;s+=`<text x="${X}" y="${Yc+14}" font-size="42" text-anchor="middle" fill="${b.fire?'#1d1a18':'#fff'}" font-family="system-ui,sans-serif"${v?` transform="rotate(-90 ${X} ${Yc})"`:''}>${cm(l)}</text>`}}
  for(const i of R.iron){
    if(i.n==='grate')for(let y=i.y0;y<i.y1;y+=32)s+=rc(i.x0,y,i.x1-i.x0,16,'#9aa0a6');
    else if(i.n==='angle')s+=rc(i.x0,i.y0,i.x1-i.x0,i.y1-i.y0,'none','stroke="#111" stroke-width="7" stroke-dasharray="18 12"');
    else if(i.n==='damper'||i.n==='plate')s+=rc(i.x0,i.y0,i.x1-i.x0,i.y1-i.y0,'#333','opacity=".45"');
    else if(i.n==='odoor'||i.n==='pdoor')s+=rc(-18,i.y0,26,i.y1-i.y0,'#222');
  }
  s+=`<text x="${W/2}" y="${D+45}" font-size="44" text-anchor="middle" fill="#6b625c" font-family="system-ui,sans-serif">перед</text>`;
  $('plan').innerHTML=s+'</svg>';
  const cutN=R.b.filter(b=>b.cut).length,f=R.b.filter(b=>b.fire).length;
  $('rowN').textContent=`Ряд ${row} з ${m.rows.length}`;$('kind').textContent=R.kind;
  $('todo').innerHTML=R.todo.map(t=>`<li>${t}</li>`).join('');
  $('rowInfo').textContent=`Цегла: червона ${R.b.length-f}, вогнетривка ${f}, з них різаних ${cutN}.`;
}

/* ---------- матеріали ---------- */
let list=[];
function calc(){
  const n=count(m),up=(v,s)=>Math.ceil(v/s)*s,fire=up(n.fire.need*1.1,10),red=up(n.red.need*1.1,10),mer=Math.ceil(7*(n.fire.need+n.red.need)/350);
  const angle=m.rows.flatMap(R=>R.iron).filter(i=>i.n==='angle').reduce((a,i)=>a+(i.y1-i.y0),0)/1000;
  list=[['Цегла червона',red,'шт'],['Цегла вогнетривка',fire,'шт'],['Мертель (глиняно-шамотний)',mer,'мішків'],['Кутник 40 мм',Math.ceil(angle),'м'],
    ['Дверцята камери арочні, близько 49×40 см',1,'шт'],...(m.plate?[['Дверцята плити високі, близько 34×52 см',1,'шт'],['Плита чавунна 71×41 см',1,'шт'],['Рушта',1,'шт'],['Дверці на чистку',1,'шт']]:[]),
    ['Засувка',m.plate?2:1,'шт'],['Пісок на засипку склепіння',Math.ceil((m.ch1-m.ch0+300)*(m.D-250)*m.rise/1e9*1000/10)*10,'л'],['Дошки й фанера на кружало',1,'компл.'],['Дріт 2 мм',up(m.rows.filter(R=>R.kind.startsWith('комин')).length*2.6,5),'м']];
  $('kBr').textContent=red+fire;$('kMe').textContent=mer;$('kKg').textContent=(n.kg/1000).toFixed(1).replace('.',',')+' т';
  $('mat').innerHTML=list.map(([a,q,u])=>`<tr><td>${a}</td><td>${q} ${u}</td></tr>`).join('');
}
let tt;const toast=t=>{const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),2200)};
$('copy').onclick=async()=>{
  const text=`Піч: ширина ${cm(m.W)}, глибина ${cm(m.D)}, висота муру ${cm(m.top)} см\n`+list.map(([a,q,u])=>`• ${a}: ${q} ${u}`).join('\n');
  if(navigator.share){try{await navigator.share({text});return}catch(e){if(e.name==='AbortError')return}}
  navigator.clipboard.writeText(text).then(()=>toast('Скопійовано. Встав у Viber.'),()=>toast('Не вдалося скопіювати'));
};
function checks(){
  const C=(k,t,d)=>`<div class="c ${k}"><b>${k==='ok'?'✓':k==='no'?'!':'?'}</b><div><strong>${t}</strong><span>${d}</span></div></div>`;
  $('checks').innerHTML=
    C('no','Порядовку ще не перевірив майстер','Зовнішній вигляд і розміри взяті з фото. Канали, склепіння і перехід димаря складені припущенням. Не клади за нею, доки тато не пройде ряди.')+
    C('ask','Куди йде дим з камери?','Тут: через хайло спереду над дверцятами, прямо в димар.')+
    C('ask','Куди йде дим з плити?','Тут: каналом у лівій стінці камери вгору, над перекриттям у той самий димар.')+
    C('ask','Яке склепіння?',`Тут: півкругле пологе, ширина ${cm(o.cw)} см, підйом ${cm(m.rise)} см, цегла на ребро по кружалу.`)+
    C('ask','Чи є теплоізоляція під подом?','Тут її нема: під лежить на двох суцільних рядах. Базальтова плита під подом довше тримала б жар.')+
    C('ask','Права стінка камери 12 см','Якщо поруч дерево або горюча стіна, цього мало. Потрібен відступ і негорючий захист.')+
    C('ok','Фундамент',`Піч важить приблизно ${(count(m).kg/1000).toFixed(1).replace('.',',')} т, потрібна окрема міцна основа з гідроізоляцією.`)+
    C('ok','Прохід через стелю','Біля дерева роби розділку з негорючої ізоляції. Димар на ребро обтягни клеєм із сіткою в 2 шари.');
}

/* ---------- керування ---------- */
const OPT=[['cw','Ширина камери всередині',[[510,'51 см'],[650,'65 см'],[770,'77 см']]],
  ['D','Глибина печі',[[900,'90 см'],[1030,'103 см'],[1160,'116 см']]],
  ['plate','Плита',[['left','зліва'],['right','справа'],['none','без плити']]],
  ['niche','Дровник унизу',[[true,'є'],[false,'нема']]],
  ['mat','Вогнетривка',[['in','лише всередині'],['all','усе вище низу']]],
  ['ceil','Висота до стелі',[[2400,'2,4 м'],[2600,'2,6 м'],[2800,'2,8 м']]]];
function ask(){
  $('a').innerHTML=OPT.map(([k,t,v])=>`<h3>${t}</h3><div class="opt">${v.map(([val,l])=>`<button data-k="${k}" data-v="${val}" aria-pressed="${o[k]===val}">${l}</button>`).join('')}</div>`).join('');
  for(const b of $('a').querySelectorAll('button'))b.onclick=()=>{const [k,,v]=OPT.find(q=>q[0]===b.dataset.k);o[k]=v.find(x=>String(x[0])===b.dataset.v)[0];
    try{localStorage.setItem('pich1',JSON.stringify(o))}catch{}m=build(o);row=m.rows.length;ask();head();calc();checks();show();view()};
}
const head=()=>{$('size').textContent=`${cm(m.W)}×${cm(m.D)}×${cm(m.top)} см`};
function show(){$('row').max=m.rows.length;$('row').value=row;$('prev').disabled=row<=1;$('next').disabled=row>=m.rows.length;draw3d();plan()}
const stop=()=>{clearInterval(timer);timer=0;$('play').textContent='▶ Показати всі'};
const go=r=>{stop();row=Math.max(1,Math.min(m.rows.length,r));show()};
function go2(t){stop();tab=t;$('foot').hidden=t!=='rows';for(const b of $('tabs').children){const on=b.dataset.t===t;b.setAttribute('aria-pressed',on);$('t-'+b.dataset.t).hidden=!on}
  if(t==='rows'){cut=smoke=false;row=1}else row=m.rows.length;sync()}
for(const b of $('tabs').children)b.onclick=()=>go2(b.dataset.t);
$('toRows').onclick=()=>{go2('rows');scrollTo(0,0)};
$('row').oninput=e=>go(+e.target.value);$('prev').onclick=()=>go(row-1);$('next').onclick=()=>go(row+1);
$('cut').onclick=()=>{cut=!cut;sync()};
$('smoke').onclick=()=>{smoke=!smoke;if(smoke){stop();row=m.rows.length}sync()};
ctl.addEventListener('start',()=>$('turn').hidden=true);
function sync(){$('cut').setAttribute('aria-pressed',cut);$('smoke').setAttribute('aria-pressed',smoke);show();view()}
$('play').onclick=()=>{if(timer)return stop();if(row>=m.rows.length)row=0;$('play').textContent='⏸ Пауза';const step=()=>{row++;show();if(row>=m.rows.length)stop()};step();timer=setInterval(step,800)};
fit();head();calc();checks();ask();go2('pick');
})();
