/* Показ порядовки барбекю: 3D, план ряду, матеріали. */
(()=>{
const $=s=>document.getElementById(s),DEF={fw:660,fd:650,fh:7,niche:true,stove:'left',chim:'mid',ch:18,lining:'fire'};
const o={...DEF};try{const s=JSON.parse(localStorage.getItem('bbq1')||'{}');for(const k in o)if(typeof s[k]===typeof o[k])o[k]=s[k]}catch{}
let m=BBQ.build(o),row=m.rows.length,cut=false,tab='size';
const box=$('view'),scene=new THREE.Scene();scene.background=new THREE.Color('#f4efea');
const cam=new THREE.PerspectiveCamera(35,1,10,30000),ren=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
ren.setPixelRatio(Math.min(devicePixelRatio,2));box.prepend(ren.domElement);
const ctl=new OrbitControls(cam,ren.domElement);ctl.enablePan=false;ctl.minDistance=1200;ctl.maxDistance=16000;ctl.maxPolarAngle=Math.PI*.52;
scene.add(new THREE.HemisphereLight('#ffffff','#8a7a6c',2.1));const sun=new THREE.DirectionalLight('#fff3e0',1.6);sun.position.set(-1800,3000,2600);scene.add(sun);
const group=new THREE.Group();scene.add(group);
const edge=new THREE.LineBasicMaterial({color:'#4a2a1a',transparent:true,opacity:.45}),mats={},mat=c=>mats[c]||(mats[c]=new THREE.MeshLambertMaterial({color:c}));
const P=(x,y,z)=>new THREE.Vector3(x-m.W/2,z,m.D/2-y);
function cube(x,y,z,dx,dy,dz,c){
  if(cut){const lim=m.D-245;if(y+dy<=lim)return;if(y<lim){dy-=lim-y;y=lim}}
  const g=new THREE.BoxGeometry(dx,dz,dy),q=new THREE.Mesh(g,mat(c));q.position.copy(P(x+dx/2,y+dy/2,z+dz/2));q.add(new THREE.LineSegments(new THREE.EdgesGeometry(g),edge));group.add(q)}
const RED=['#d8875a','#cf7248','#e09a6c','#d67f50'],FIRE=['#e6c98c','#dfbe7c','#edd49c'],DK='#34302e';
function iron(i){
  if(i.n==='door'){const h=i.z1-i.z0;cube(i.x0,-22,i.z0,i.x1-i.x0,22,h,DK);for(const [a,b] of [[.06,.56],[.62,.94]])cube(i.x0+24,-36,i.z0+h*a,i.x1-i.x0-48,14,h*(b-a),'#55504c')}
  else if(i.n==='grate')for(let x=i.x0+5;x<i.x1-12;x+=34)cube(x,i.y0,i.z,18,i.y1-i.y0,14,DK);
  else if(i.n==='plate'){cube(i.x0,i.y0,i.z,i.x1-i.x0,i.y1-i.y0,18,DK);const cx=(i.x0+i.x1)/2;for(const f of [.27,.7]){const g=new THREE.CylinderGeometry(105,105,8,32),q=new THREE.Mesh(g,mat('#141211'));q.position.copy(P(cx,i.y0+(i.y1-i.y0)*f,i.z+22));if(!cut||i.y0+(i.y1-i.y0)*f>m.D-245)group.add(q)}}
  else if(i.n==='damper'){cube(i.x0,i.y0,i.z,i.x1-i.x0,i.y1-i.y0,10,DK);cube((i.x0+i.x1)/2-70,i.y0-70,i.z,140,70,10,DK)}
  else cube(i.x0,i.y0,i.z,i.x1-i.x0,i.y1-i.y0,i.n==='rod'?10:6,DK)}
function draw(){
  for(const q of [...group.children]){q.traverse(k=>k.geometry&&k.geometry.dispose());group.remove(q)}
  cube(-120,-120,-60,m.W+240,m.D+240,58,'#d9cfc4');
  m.rows.slice(0,row).forEach((R,ri)=>{const now=ri===row-1&&row<m.rows.length;
    R.b.forEach((b,i)=>cube(b.x,b.y,b.z,b.dx,b.dy,b.dz,now?(b.fire?'#ffd978':'#d9421f'):(b.fire?FIRE[(i+ri)%3]:RED[(i*7+ri*3)%4])));R.iron.forEach(iron)});
}
function home(front){const h=front?m.H:row*75+300,a=cam.aspect,d=Math.max(h*1.75,(m.W+500)/a*1.55);
  ctl.target.set(0,h*.45,0);cam.position.set(front?0:-d*.55,h*.5+d*(front?.05:.25),d*(front?1:.8));ctl.update()}
const fit=()=>{const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;ren.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()};
new ResizeObserver(fit).observe(box);ren.setAnimationLoop(()=>{ctl.update();ren.render(scene,cam)});

function plan(){
  const R=m.rows[row-1],W=m.W,D=m.D,flip=b=>D-b.y-b.dy;
  let s=`<svg viewBox="-20 -20 ${W+40} ${D+90}" role="img" aria-label="План ряду ${row}"><rect width="${W}" height="${D}" fill="none" stroke="#c9beb3" stroke-width="4" stroke-dasharray="18 14"/>`;
  for(const b of R.b){s+=`<rect x="${b.x}" y="${flip(b)}" width="${b.dx}" height="${b.dy}" rx="5" fill="${b.fire?'#e6c98c':'#cf7248'}" stroke="#3a2015" stroke-width="4"/>`;
    if(b.cut){const v=b.dy>b.dx,X=b.x+b.dx/2,Y=flip(b)+b.dy/2;if(Math.max(b.dx,b.dy)>75)s+=`<text x="${X}" y="${Y+14}" font-size="40" text-anchor="middle" font-family="system-ui" transform="${v?`rotate(-90 ${X} ${Y})`:''}">${Math.round(b.len/10)}</text>`}}
  for(const i of R.iron){if(i.x0===undefined)continue;const y0=i.y0===undefined?-20:D-i.y1,h=i.y0===undefined?36:i.y1-i.y0;
    s+=`<rect x="${i.x0}" y="${y0}" width="${i.x1-i.x0}" height="${h}" fill="${i.n==='angle'||i.n==='rod'?DK:'none'}" stroke="${DK}" stroke-width="9"${i.n==='angle'?' opacity=".8"':''}/>`}
  s+=`<text x="${W/2}" y="${D+60}" font-size="44" text-anchor="middle" font-family="system-ui" fill="#8a7a6c">перед</text></svg>`;
  $('plan').innerHTML=s;
  const c=R.b.filter(b=>b.cut).length,f=R.b.filter(b=>b.fire).length;
  $('kind').textContent=R.kind;$('rowInfo').textContent=`Цілих ${R.b.length-c}, різаних ${c}`+(f?`, з них вогнетривких ${f}`:'')+`. Низ ряду на висоті ${Math.round(R.z/10)} см.`;
  $('todo').innerHTML=R.todo.map(t=>`<li>${t}</li>`).join('');
}
const num=v=>String(Math.round(v/10));
function mats_(){
  const n=BBQ.count(m),up=v=>Math.ceil(v*1.1/10)*10,red=up(n.red.need),fire=n.fire.need?up(n.fire.need):0,all=n.red.need+n.fire.need;
  const L=[['Цегла червона М100, 250×120×65',red,'шт'],['Цегла вогнетривка',fire,'шт'],['Мертель / глиняна суміш',Math.ceil(7*all/350),'мішків'],
    ...(m.stove?[['Плита чавунна на 2 конфорки',1,'шт'],['Дверцята топка + піддувало',1,'шт'],['Рушта',1,'шт']]:[]),
    ['Кутник 50 мм, відрізки',Math.ceil((m.niche?2:1)*(o.fw+120)/1000*10)/10,'м'],['Прут Ø10 під решітку й над нішею',m.niche?6:2,'м'],['Шибер',1,'шт'],['Ковпак на димар 51×38',1,'шт']];
  $('mat').innerHTML=L.filter(r=>r[1]).map(([a,q,u])=>`<tr><td>${a}</td><td>${String(q).replace('.',',')} ${u}</td></tr>`).join('');
}
function sizes(){
  $('dims').textContent=`Ширина ${num(m.W)} см, глибина ${num(m.D)} см, висота ${num(m.H)} см. Топка ${num(o.fw)}×${num(o.fd)} см, висота ${num(o.fh*75)} см. Під топки ${num(m.floorZ)} см.`;
  for(const g of document.querySelectorAll('[data-k]'))for(const b of g.children)b.setAttribute('aria-pressed',String(o[g.dataset.k])===b.dataset.v);
}
function sync(){
  $('rowN').textContent=row>=m.rows.length?`Усі ${m.rows.length} рядів`:`Ряд ${row} з ${m.rows.length}`;$('row').max=m.rows.length;$('row').value=row;
  draw();plan();mats_();sizes();
  for(const t of ['size','row','mat']){$('t-'+t).hidden=t!==tab;$('b-'+t).setAttribute('aria-selected',t===tab)}
}
function go(r){row=Math.max(1,Math.min(m.rows.length,r));sync()}
$('row').oninput=e=>go(+e.target.value);$('prev').onclick=()=>{tab='row';go(row-1)};$('next').onclick=()=>{tab='row';go(row+1)};
$('all').onclick=()=>{go(m.rows.length);home()};$('front').onclick=()=>{cut=false;$('cut').setAttribute('aria-pressed',false);go(m.rows.length);home(true)};
$('cut').onclick=e=>{cut=!cut;e.target.setAttribute('aria-pressed',cut);draw()};
for(const t of ['size','row','mat'])$('b-'+t).onclick=()=>{tab=t;sync()};
for(const g of document.querySelectorAll('[data-k]'))g.onclick=e=>{const v=e.target.dataset.v;if(v===undefined)return;const k=g.dataset.k;
  o[k]=typeof DEF[k]==='number'?+v:typeof DEF[k]==='boolean'?v==='true':v;const whole=row>=m.rows.length;m=BBQ.build(o);if(whole||row>m.rows.length)row=m.rows.length;
  try{localStorage.setItem('bbq1',JSON.stringify(o))}catch{}sync();if(k==='fw'||k==='stove'||k==='ch'||k==='fh')home()};
$('reset').onclick=()=>{Object.assign(o,DEF);try{localStorage.removeItem('bbq1')}catch{}m=BBQ.build(o);row=m.rows.length;sync();home()};
fit();sync();home();
window.__bbq={o,get m(){return m},go,home};
})();
