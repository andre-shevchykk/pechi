/* Грубка 3D: показ порядовки з model.js. Світ: Z до глядача = дверцята, X = ширина. */
(()=>{
const {build,count,weak,B,E,CY1}=Grubka,$=s=>document.getElementById(s);
const VIDEO='https://www.youtube.com/watch?v=npYafPAM3C0&t=';
const o={L:1100,edge:8,tops:2,pairs:4,door:'razom',comin:'front',mat:'top',pipe:4};
try{const s=JSON.parse(localStorage.getItem('grubka')||'{}');for(const k in o)if(typeof s[k]===typeof o[k])o[k]=s[k]}catch{}
addEventListener('pagehide',keep);document.addEventListener('visibilitychange',keep);
function keep(){try{localStorage.setItem('grubka',JSON.stringify(o))}catch{}}
let m=build(o),row=m.rows.length,cut=false,smoke=false,showWeak=false,timer=0,tab='pick',q=0;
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
function cube(x,y,z,dx,dy,dz,color,op){
  const ghost=smoke&&!cut;if(ghost)op=.13;
  const far=cut&&y>B-E-30; // у розрізі задня стінка темніша, щоб було видно канали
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
  else if(i.n==='mortar')cube(i.x0,i.y0,i.z0,i.x1-i.x0,i.y1-i.y0,i.z1-i.z0,'#b7ab8f');
  else if(i.n==='damper'){ // пластина шибера з отвором
    const h=13;cube(i.x0,i.y0,i.z0,i.hx-h-i.x0,i.y1-i.y0,7,DK);cube(i.hx+h,i.y0,i.z0,i.x1-i.hx-h,i.y1-i.y0,7,DK);cube(i.hx-h,i.y0,i.z0,2*h,i.hy-h-i.y0,7,DK);cube(i.hx-h,i.hy+h,i.z0,2*h,i.y1-i.hy-h,7,DK)}
  else if(i.n==='pipe'){const g=new THREE.CylinderGeometry(i.out/2,i.out/2,i.z1-i.z0,28,1,true),q=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:'#b9bcc0',side:THREE.DoubleSide,transparent:smoke,opacity:smoke?.35:1}));q.position.copy(P(i.x,i.y,(i.z0+i.z1)/2));group.add(q)}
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
  if(showWeak)for(const w of weak(m)){if(w.r>row)continue;const s=w.ax==='x'?[w.pos-12,w.at?B:-14,24,14]:[w.at?m.L:-14,w.pos-12,14,24];cube(s[0],s[1],w.z-90,s[2],s[3],180,'#ff1e00')}
  if(smoke)drawSmoke();
}
function drawSmoke(){ // кожна нитка = один канал: 4 вгору, 2 вниз, 2 в комин
  const z=m.zones,mid=q=>(q.a+q.b)/2,X=x=>m.back?m.L-x:x,ups=z.filter((q,i)=>q.dir>0&&i>0),dn=z.filter(q=>q.dir<0),zb=m.zOf(m.first)+130,zt=m.zOf(m.last)+30,f=mid(z[0]),cx=m.back?m.L-m.comin:m.comin;
  for(const y of [144,366])ups.forEach((u,ui)=>{
    const d=dn.length>1?dn[dn.length-1-ui]||dn[0]:dn[0],off=ups.length>1&&dn.length===1?(ui?28:-28):0,ud=mid(u),dd=mid(d)+off,ff=f+(ups.length>1?(ui?24:-24):0),hi=zt+(ui?45:-15),lo=zb-(ui?45:0);
    const c=new THREE.CatmullRomCurve3([P(270,y,430),P(X(ud)+(m.back?40:-60),y,600),P(X(ud),y,820),P(X(ud),y,hi-140),P(X(ud-50),y,hi),P(X(dd+45),y,hi),P(X(dd),y,hi-140),P(X(dd),y,lo+110),P(X(dd-45),y,lo-20),P(X(ff+35),y,lo-20),P(X(ff),y,lo+130),P(X(ff),y,zt),P(X(cx),(y+255)/2,m.H+40),P(X(cx),255,m.H+780)],false,'catmullrom',.25);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(c,170,8,8),new THREE.MeshBasicMaterial({color:'#5b9be0',transparent:true,opacity:.55})));
    for(let i=0;i<16;i++){const p=new THREE.Mesh(new THREE.SphereGeometry(23,12,10),new THREE.MeshBasicMaterial());p.userData={t:i/16,c};group.add(p);puffs.push(p)}});
  tint();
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
  const seen=R.b.filter(b=>b.dz===120||!R.b.some(q=>q!==b&&q.z>b.z&&q.x<b.x+b.dx&&b.x<q.x+q.dx&&q.y<b.y+b.dy&&b.y<q.y+q.dy));
  for(const b of seen){s+=`<rect x="${b.x}" y="${b.y}" width="${b.dx}" height="${b.dy}" rx="4" fill="${b.fire?'#d9b36c':'#c0563a'}" stroke="#3a2015" stroke-width="3"/>`;
    if(b.cut){const v=b.dx<b.dy,X=b.x+b.dx/2,Y=b.y+b.dy/2,l=b.len>=249?Math.min(b.dx,b.dy):b.len;s+=`<text x="${X}" y="${Y+13}" font-size="38" text-anchor="middle" fill="${b.fire?'#1d1a18':'#fff'}" font-family="system-ui,sans-serif"${v?` transform="rotate(-90 ${X} ${Y})"`:''}>${cm(l)}</text>`}}
  for(const i of R.iron){
    if(i.n==='grate')for(let y=i.y0;y<i.y1;y+=32)s+=`<rect x="${i.x0}" y="${y}" width="${i.x1-i.x0}" height="16" fill="#9aa0a6"/>`;
    else if(i.n==='angle')s+=`<rect x="${i.x0}" y="${i.y0}" width="${i.x1-i.x0}" height="${i.y1-i.y0}" fill="none" stroke="#111" stroke-width="5" stroke-dasharray="16 10"/>`;
    else if(i.n==='damper'){const x0=Math.max(-55,i.x0),y0=Math.max(-18,i.y0);s+=`<rect x="${x0}" y="${y0}" width="${i.x1-x0}" height="${i.y1-y0}" fill="#333" opacity=".8"/><rect x="${i.hx-13}" y="${i.hy-13}" width="26" height="26" fill="#fff"/>`}
    else if(i.n==='pipe')s+=`<circle cx="${i.x}" cy="${i.y}" r="${i.d/2}" fill="none" stroke="#7a7f85" stroke-width="10"/>`;
  }
  if(row>=3&&row<=9)s+=`<rect x="-36" y="118" width="32" height="274" fill="${row===5&&o.door!=='razom'?'none':'#333'}"/>`;
  for(const [a,b,c,d] of R.wire)s+=`<path d="M${a} ${b}L${c} ${d}" stroke="#e9edf0" stroke-width="9"/><path d="M${a} ${b}L${c} ${d}" stroke="#6d747b" stroke-width="5"/>`;
  $('plan').innerHTML=s+'</svg>';
  const cutN=R.b.filter(b=>b.cut).length;
  $('rowN').textContent=`Ряд ${row} з ${m.rows.length}`;$('kind').textContent=R.kind;
  $('todo').innerHTML=R.todo.map(t=>`<li>${t}</li>`).join('');
  $('rowInfo').textContent=`Цегла ${R.b.every(b=>b.fire)?'вогнетривка':'червона'}: цілих ${R.b.length-cutN}, різаних ${cutN}.`;
  $('vid').hidden=R.vid==null;$('vid').href=VIDEO+R.vid+'s';$('vid').textContent=`▶ Відео (${Math.floor(R.vid/60)}:${String(R.vid%60).padStart(2,'0')})`;
}

/* ---------- матеріали ---------- */
let list=[],n=null;
function calc(){
  n=count(m);const up=(v,s)=>Math.ceil(v/s)*s,all=n.fire.need+n.red.need,buyF=up(n.fire.need*1.05,5),buyR=up(n.red.need*1.05,5),mer=Math.ceil(7*all/350);
  list=[['Цегла вогнетривка',buyF,'шт'],['Цегла червона',buyR,'шт'],['Мертель',mer,'мішків'],['Дріт 2 мм',up(n.wire+5,5),'м'],['Кутник 40 мм',o.door==='razom'?1:2,'м'],['Рушта',1,'шт'],
    ...(o.door==='razom'?[['Дверцята високі, 25×50 см',1,'шт']]:[[o.door==='sklo'?'Дверцята зі склом':'Дверцята топкові',1,'шт'],['Дверцята піддувала',1,'шт']]),
    ['Шибер',1,'шт'],['Труба сендвіч 150',o.pipe,'м']].filter(r=>r[1]);
  $('kBr').textContent=buyF+buyR;$('kMe').textContent=mer;$('kKg').textContent='≈'+(n.kg/1000).toFixed(1).replace('.',',')+' т';
  $('mat').innerHTML=list.map(([a,q,u])=>`<tr><td>${a}</td><td>${String(q).replace('.',',')} ${u}</td></tr>`).join('');
  $('detail').textContent=`Рівно на грубку йде ${all} цеглин, у списку з запасом 5%. Мертель за нормою нашої таблиці.`;
  checks();
}

/* ---------- перевірка ---------- */
function checks(){
  $('pipe').value=o.pipe;$('pN').textContent=String(o.pipe).replace('.',',')+' м';
  const w=weak(m),h=(m.top-m.grateZ)/1000+o.pipe,f=x=>x.toFixed(1).replace('.',','),area=o.L*B/1e6,rows=[...new Set(w.map(x=>x.r))];
  const C=[[h>=5?'ok':'no',h>=5?'Тяга: висоти вистачає':'Тяга: труба закоротка',`Від рушти до верху труби ${f(h)} м. За ДБН треба від 5 м.`],
    [w.length?'ask':'ok',w.length?`Слабкі місця: ${w.length}`:'Шви перевʼязані',w.length?`Шов над швом у рядах ${rows.join(', ')}. Там обовʼязково дріт або різати цеглу інакше.`:'Ніде шов не стоїть над швом.',w.length?'weak':''],
    ['ask',`Вага приблизно ${Math.round(n.kg/50)*50} кг`,`Це ${Math.round(n.kg/area/100)*100} кг на 1 м². Деревʼяна підлога такого не тримає. Бетонна основа щонайменше ${cm(B+200)}×${cm(o.L+200)} см, товщину й арматуру має визначити будівельник.`],
    ['ask','Шибер з отвором','Отвір від 15×15 мм (ДБН). Не закривати, поки є жар, і поставити датчик чадного газу.'],
    ['ask','Прохід через стелю','Закрити негорючим. Відступ від сендвіч-труби до дерева дивись у паспорті труби.'],
    ['ask','Підлога перед дверцятами','На деревʼяній підлозі металевий лист 70×50 см (ДБН).'],
    ...(o.comin==='back'?[['no','Комин ззаду','Дим піднімається одразу над дверцятами, може диміти при відкриванні. Спершу погодь із татом.']]:[]),
    ['no','Порядовку ще не перевірив майстер','До цього за нею не класти.']];
  $('checks').innerHTML=C.map(([k,t,d,b])=>`<div class="c ${k}"><b>${k==='ok'?'✓':k==='no'?'✕':'!'}</b><div><strong>${t}</strong><span>${d}</span>${b?`<br><button id="wk">${showWeak?'Сховати':'Показати на грубці'}</button>`:''}</div></div>`).join('');
  if($('wk'))$('wk').onclick=()=>{showWeak=!showWeak;if(showWeak){cut=smoke=false;row=m.rows.length}sync();checks()};
}

/* ---------- вибір: одне питання на екрані ---------- */
const bestPairs=()=>o.L>=900?4:3;
const shots={};
function snap(over,mode){ // маленька картинка варіанта, намальована тією самою моделлю
  const key=JSON.stringify([{...o,pipe:0},over,mode]);if(shots[key])return shots[key];
  const keep=[m,row,cut,smoke,showWeak,cam.position.clone(),ctl.target.clone(),cam.aspect];
  m=build({...o,...over});row=m.rows.length;cut=mode==='cut';smoke=mode==='smoke'||cut;showWeak=false;
  cam.aspect=.8;cam.updateProjectionMatrix();ren.setPixelRatio(1);ren.setSize(240,300);draw3d();
  if(mode==='door'){cam.position.set(-420,620,m.L/2+1150);cam.lookAt(0,330,m.L/2)}else{view();cam.lookAt(ctl.target)}
  ren.render(scene,cam);const url=ren.domElement.toDataURL('image/jpeg',.8);
  [m,row,cut,smoke,showWeak]=keep;cam.position.copy(keep[5]);ctl.target.copy(keep[6]);cam.aspect=keep[7];ren.setPixelRatio(Math.min(devicePixelRatio,2));fit();draw3d();ctl.update();
  return shots[key]=url;
}
const Q=[
  {t:'Який розмір?',html:()=>`<label class="sl">Довжина <b>${cm(o.L)} см</b><input type="range" id="len" min="700" max="1300" step="50" value="${o.L}"></label><label class="sl">Висота <b>${cm(m.H)} см</b><input type="range" id="h" min="5" max="9" value="${o.edge}"></label><p class="hint">Ширина 51 см, на дві цеглини. Висота міняється цілими рядами.</p>
    <label class="sl">Рядів перекриття зверху <b>${o.tops}</b><input type="range" id="tops" min="2" max="3" value="${o.tops}"></label>`,
    on(){$('len').oninput=e=>{o.L=+e.target.value;o.pairs=bestPairs();ch(1)};$('h').oninput=e=>{o.edge=+e.target.value;ch(1)};$('tops').oninput=e=>{o.tops=+e.target.value;ch(1)}}},
  {t:'Які дверцята?',k:'door',mode:'door',opt:[['razom','Високі','топка й піддувало в одній рамі','Ставимо найчастіше'],['okremo','Двоє окремих','топка і піддувало'],['sklo','Зі склом','видно вогонь, піддувало окремо']]},
  {t:'Де комин?',html:()=>{const c=o.comin==='back'?o.L-340:20;return `<p class="hint">Потягни комин пальцем уперед або назад.</p><svg id="drag" viewBox="-70 -30 ${o.L+110} ${B+60}"><rect width="${o.L}" height="${B}" rx="8" fill="#c0563a"/><rect x="-40" y="118" width="36" height="274" fill="#333"/><text x="${o.L/2}" y="${B/2+16}" font-size="46" text-anchor="middle" fill="#fff" font-family="system-ui,sans-serif">${o.comin==='back'?'← дверцята':'дверцята зліва'}</text><g id="cm" transform="translate(${c} 92)"><rect width="325" height="325" rx="8" fill="#ffb800" stroke="#1d1a18" stroke-width="6"/><circle cx="162" cy="162" r="80" fill="#1d1a18"/><text x="162" y="300" font-size="42" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="700">комин</text></g></svg>
    <p class="hint">${o.comin==='back'?'Ззаду: дим піднімається одразу над дверцятами. Спершу погодь із татом.':'Спереду, над дверцятами: як на вашій грубці.'} Посередині поки не можна.</p>`},
    on(){const g=$('drag'),c=$('cm');let sx=null,base=0,cur=0;const W=()=>(o.L+110)/g.clientWidth;
      g.onpointerdown=e=>{g.setPointerCapture(e.pointerId);sx=e.clientX;base=cur=o.comin==='back'?o.L-340:20};
      g.onpointermove=e=>{if(sx===null)return;cur=Math.max(20,Math.min(o.L-340,base+(e.clientX-sx)*W()));c.setAttribute('transform',`translate(${cur} 92)`)};
      g.onpointerup=e=>{if(sx===null)return;const tap=Math.abs(e.clientX-sx)<6,r=g.getBoundingClientRect(),mid=tap?(e.clientX-r.left)*W()-70:cur+162;sx=null;o.comin=mid>o.L/2?'back':'front';ch()}}},
  {t:'Скільки каналів?',k:'pairs',mode:'cut',opt:[[3,'6 каналів','2 вгору, 2 вниз, 2 в комин'],[4,'8 каналів','4 вгору, 2 широкі вниз, 2 в комин'],[5,'10 каналів','4 вгору, 4 вниз, 2 в комин']],
    off:v=>v===4&&o.L<900||v===5&&o.L<1000,rec:()=>bestPairs()},
  {t:'Яка цегла?',k:'mat',mode:'all',opt:[['top','Топка біла, решта червона',''],['all','Уся біла','вогнетривка']]},
];
function ask(){
  const c=Q[q];$('q').textContent=c.t;$('dots').innerHTML=Q.map((_,i)=>`<i class="${i<=q?'on':''}"></i>`).join('');
  if(c.html){$('a').innerHTML=c.html();c.on()}
  else{$('a').innerHTML='<div class="cards">'+c.opt.map(([v,t,d,b])=>{const off=c.off&&c.off(v),rec=b||(c.rec&&c.rec()===v?'Радимо':'');return `<button class="card" data-v="${v}" aria-pressed="${o[c.k]===v}" ${off?'disabled':''}>${off?'':`<img alt="" src="${snap({[c.k]:v},c.mode)}">`}${rec&&!off?`<em>${rec}</em>`:''}<span>${t}</span><small>${off?`від ${v===5?100:90} см довжини`:d}</small></button>`}).join('')+'</div>';
    for(const b of $('a').querySelectorAll('.card'))b.onclick=()=>{o[c.k]=c.k==='pairs'?+b.dataset.v:b.dataset.v;ch()}}
  $('qb').disabled=q===0;$('qn').textContent=q===Q.length-1?'Дивитися ряди ›':'Далі ›';
}
function ch(slide){ // щось змінили
  m=build(o);row=m.rows.length;head();calc();show();
  if(slide){const L=$('a').querySelectorAll('.sl b');L[0].textContent=cm(o.L)+' см';L[1].textContent=cm(m.H)+' см';L[2].textContent=o.tops;view()}else ask();
}
$('qb').onclick=()=>{q--;ask()};$('qn').onclick=()=>{if(q<Q.length-1){q++;ask()}else go2('rows')};

/* ---------- керування ---------- */
const head=()=>{$('size').textContent=`51×${cm(o.L)}×${cm(m.H)} см`};
function show(){$('row').max=m.rows.length;$('row').value=row;$('prev').disabled=row<=1;$('next').disabled=row>=m.rows.length;draw3d();plan()}
const stop=()=>{clearInterval(timer);timer=0;$('play').textContent='▶ Показати всі'};
const go=r=>{stop();row=Math.max(1,Math.min(m.rows.length,r));show()};
function go2(t){stop();tab=t;for(const b of $('tabs').children){const on=b.dataset.t===t;b.setAttribute('aria-pressed',on);$('t-'+b.dataset.t).hidden=!on}
  if(t==='rows'){if(smoke||showWeak||cut){smoke=showWeak=cut=false}row=1}else row=m.rows.length;if(t!=='chk')showWeak=false;if(t==='pick')ask();sync();checks()}
for(const b of $('tabs').children)b.onclick=()=>go2(b.dataset.t);
$('row').oninput=e=>go(+e.target.value);$('prev').onclick=()=>go(row-1);$('next').onclick=()=>go(row+1);
$('pipe').oninput=e=>{o.pipe=+e.target.value;calc()};
$('cut').onclick=()=>{cut=!cut;sync()};
$('smoke').onclick=()=>{smoke=!smoke;if(smoke){stop();row=m.rows.length}sync()};
function sync(){$('cut').setAttribute('aria-pressed',cut);$('smoke').setAttribute('aria-pressed',smoke);show();view()}
$('play').onclick=()=>{
  if(timer)return stop();if(row>=m.rows.length)row=0;$('play').textContent='⏸ Пауза';
  const step=()=>{row++;show();if(row>=m.rows.length)stop()};step();timer=setInterval(step,900);
};
let tt;const toast=t=>{const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),2200)};
$('copy').onclick=()=>{
  const d={razom:'високі, топка й піддувало разом',okremo:'топкові й піддувало окремо',sklo:'зі склом'}[o.door];
  const t=`Ваша грубка: ширина 51, довжина ${cm(o.L)}, висота ${cm(m.H)} см\nДверцята: ${d}\nКомин: ${o.comin==='back'?'ззаду':'спереду, над дверцятами'}\nВага: приблизно ${n.kg} кг, потрібна міцна основа\n\nМатеріали:\n`+list.map(([a,q,u])=>`• ${a}: ${String(q).replace('.',',')} ${u}`).join('\n');
  navigator.clipboard.writeText(t).then(()=>toast('Скопійовано'),()=>toast('Не вдалося скопіювати'));
};
$('pipe').value=o.pipe;fit();head();calc();show();view();go2('pick');
})();
