/* Грубка 3D: сітка клітинок 127,5×127,5 мм, ряд 70 мм. x 0..7 (довжина), y 0..3 (y=0 перед). */
(()=>{
const NX=8,NY=4,C=127.5,RH=70,GAP=5,BH=65;
const $=s=>document.getElementById(s);
let H=27,row=27,cut=false,smoke=false,meters=5,timer=0;

/* ---------- порядовка ---------- */
function voids(r){ // які клітинки порожні в ряду r
  const v=new Set(),add=(x0,x1,y0,y1)=>{for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)v.add(x+','+y)};
  const top=H-3;                       // останній ряд перевалу
  if(r<=2||r>top) return v;            // підошва і перекриття суцільні
  add(5,6,1,2);                        // опускний канал і збірник
  if(r<=4){add(1,3,1,2);add(1,2,0,0);add(5,5,0,0)}   // піддувало, дверцята, прочистка
  if(r<=5) add(5,6,3,3);               // вихід у комин
  if(r>=5&&r<=12) add(1,3,1,2);        // топка
  if(r>=6&&r<=8) add(1,2,0,0);         // топкові дверцята
  if(r>12) add(1,2,1,2);               // підйомний канал
  if(r>=top-1) add(1,6,1,2);           // перевал
  return v;
}
function lay(r){ // розкладка цегли з перев'язкою
  const v=voids(r),used=new Set(),out=[];
  const free=(x,y)=>x<NX&&y<NY&&!v.has(x+','+y)&&!used.has(x+','+y);
  const put=(x,y,dx,dy)=>{for(let i=0;i<dx;i++)for(let j=0;j<dy;j++)used.add((x+i)+','+(y+j));out.push({x,y,dx,dy})};
  const runX=y=>{for(let x=0;x<NX;x++)if(free(x,y))put(x,y,free(x+1,y)?2:1,1)};
  const runY=x=>{for(let y=0;y<NY;y++)if(free(x,y))put(x,y,1,free(x,y+1)?2:1)};
  const full=v.size===0;
  if(full){ if(r%2) for(let y=0;y<NY;y++)runX(y); else for(let x=0;x<NX;x++)runY(x); }
  else if(r%2){ runX(0);runX(3);[0,7,4,3].forEach(runY);runX(1);runX(2) }
  else { [0,7].forEach(runY);runX(0);runX(3);[4,3].forEach(runY);runX(1);runX(2) }
  return out;
}
const fire=r=>r>=5&&r<=H-3;
let rows=[];
const build=()=>{rows=Array.from({length:H},(_,i)=>lay(i+1))};

/* залізо: [назва, x, y, z, ширина, глибина, висота, ряд] у мм */
function iron(){
  const top=H-3,L=[];
  const door=(n,x,w,r0,r1)=>L.push([n,x*C+4,-18,(r0-1)*RH,w*C-8,18,(r1-r0+1)*RH-GAP,r0]);
  door('Піддувальні дверцята',1,2,3,4); door('Топкові дверцята',1,2,6,8); door('Прочистка',5,1,3,4);
  for(let i=0;i<7;i++) L.push(['Колосник',1.15*C+i*48,1.1*C,4*RH-6,22,1.8*C,12,5]);
  for(const x of [1.6,3.1,4.6,5.9]) L.push(['Кутник над каналом',x*C,.8*C,top*RH-4,40,2.4*C,8,top+1]);
  L.push(['Шибер',4.9*C,3*C,5*RH+2,2.2*C,C+110,6,6]);
  return L;
}

/* ---------- 3D ---------- */
const box=$('view');
const scene=new THREE.Scene();scene.background=new THREE.Color('#f4efea');
const cam=new THREE.PerspectiveCamera(35,1,10,30000);
const ren=new THREE.WebGLRenderer({antialias:true});ren.setPixelRatio(Math.min(devicePixelRatio,2));box.prepend(ren.domElement);
const ctl=new OrbitControls(cam,ren.domElement);ctl.enablePan=false;ctl.minDistance=1200;ctl.maxDistance=9000;ctl.maxPolarAngle=Math.PI*.52;
scene.add(new THREE.HemisphereLight('#ffffff','#8a7a6c',2.1));
const sun=new THREE.DirectionalLight('#fff3e0',1.6);sun.position.set(1500,3000,2200);scene.add(sun);
const floor=new THREE.Mesh(new THREE.BoxGeometry(2200,20,1600),new THREE.MeshLambertMaterial({color:'#d9cfc4'}));floor.position.y=-12;scene.add(floor);
const group=new THREE.Group();scene.add(group);
const edgeMat=new THREE.LineBasicMaterial({color:'#4a2a1a',transparent:true,opacity:.45});
const mats={};const mat=c=>mats[c]||(mats[c]=new THREE.MeshLambertMaterial({color:c}));
function cube(x,y,z,w,d,h,color){ // координати моделі: x вправо, y вглиб, z вгору
  const g=new THREE.BoxGeometry(w,h,d),m=new THREE.Mesh(g,mat(color));
  m.position.set(x+w/2-NX*C/2,z+h/2,NY*C/2-(y+d/2));
  m.add(new THREE.LineSegments(new THREE.EdgesGeometry(g),edgeMat));group.add(m);return m;
}
const clearGroup=()=>{for(const m of [...group.children]){m.traverse(o=>o.geometry&&o.geometry.dispose());group.remove(m)}};
function draw3d(){
  clearGroup();
  for(let r=1;r<=row;r++) rows[r-1].forEach((b,i)=>{
    let y0=b.y,dy=b.dy;
    if(cut&&r>2){ if(y0+dy<=2)return; if(y0<2){dy=y0+dy-2;y0=2} } // прибрано передню половину
    const tone=(i*7+r*3)%3,col=fire(r)?['#d9b36c','#d1aa63','#e0bd79'][tone]:['#b5482c','#a8402a','#bd5234'][tone];
    cube(b.x*C+GAP/2,y0*C+GAP/2,(r-1)*RH,b.dx*C-GAP,dy*C-GAP,BH,col);
  });
  for(const [n,x,y,z,w,d,h,r] of iron()){
    if(row<r||(cut&&y<0))continue;
    cube(x,y,z,w,d,h,'#3b3b3e');
    if(n.includes('дверцята')||n==='Прочистка') cube(x+w-45,y-14,z+h/2-12,22,14,24,'#c9c9c9');
  }
  if(smoke) drawSmoke();
}
let puffs=[],path=null;
function drawSmoke(){
  const top=H-3,P=(x,y,z)=>new THREE.Vector3(x*C-NX*C/2,z,NY*C/2-y*C);
  path=new THREE.CatmullRomCurve3([P(2.2,1.9,5*RH),P(2,2,12*RH),P(2,2,(top-2.5)*RH),P(2.6,2,(top-1)*RH),P(5,2,(top-1)*RH),P(6,2,(top-2.5)*RH),P(6,2,8*RH),P(6,2.3,3.2*RH),P(6,4.3,3*RH)],false,'catmullrom',.2);
  const line=new THREE.Mesh(new THREE.TubeGeometry(path,120,7,6),new THREE.MeshBasicMaterial({color:'#2f6fd6',transparent:true,opacity:.35}));group.add(line);
  puffs=Array.from({length:18},(_,i)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(26,10,8),new THREE.MeshBasicMaterial({color:i<5?'#ff7a1a':'#5d6b7c'}));m.userData.t=i/18;group.add(m);return m});
}
let last=performance.now();
ren.setAnimationLoop(now=>{
  const dt=Math.min(.05,(now-last)/1000);last=now;
  if(smoke&&path)for(const p of puffs){p.userData.t=(p.userData.t+dt*.09)%1;p.position.copy(path.getPointAt(p.userData.t));p.material.color.set(p.userData.t<.2?'#ff7a1a':'#5d6b7c')}
  ctl.update();ren.render(scene,cam);
});
function view(){ // камера: вся грубка в кадрі
  const h=H*RH,a=cam.aspect,dist=Math.max(h*2.1,1900/a*1.45);
  ctl.target.set(0,h*.47,0);cam.position.set(dist*.48,h*.5+dist*.34,dist*.8);ctl.update();
}
new ResizeObserver(()=>{const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;ren.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()}).observe(box);

/* ---------- план ряду ---------- */
function plan(){
  const S=C,bs=rows[row-1],col=fire(row)?'#d9b36c':'#b5482c',v=voids(row);
  let s=`<svg viewBox="-40 -40 ${NX*S+80} ${NY*S+80}" role="img" aria-label="План ряду ${row}">`;
  for(const k of v){const [x,y]=k.split(',').map(Number);s+=`<rect x="${x*S}" y="${(NY-1-y)*S}" width="${S}" height="${S}" fill="#4a423c"/>`}
  for(const b of bs)s+=`<rect x="${b.x*S+3}" y="${(NY-b.y-b.dy)*S+3}" width="${b.dx*S-6}" height="${b.dy*S-6}" rx="5" fill="${col}" stroke="#4a2a1a" stroke-width="2"/>`;
  $('plan').innerHTML=s+'</svg>';
  const full=bs.filter(b=>b.dx+b.dy===3).length,half=bs.length-full,top=H-3;
  const notes=[];
  if(row<=2)notes.push('підошва, суцільний ряд');
  if(row===3||row===4)notes.push('піддувало, прочистка, вихід у комин');
  if(row===5)notes.push('кладемо колосник, починається топка');
  if(row>=6&&row<=8)notes.push('топкові дверцята');
  if(row===6)notes.push('шибер на виході в комин');
  if(row>8&&row<=12)notes.push('топка й опускний канал');
  if(row>12&&row<top-1)notes.push('підйомний і опускний канали');
  if(row>=top-1&&row<=top)notes.push('перевал: дим переходить в опускний канал');
  if(row===top+1)notes.push('на кутники кладемо перекриття');
  if(row>top+1)notes.push('перекриття');
  $('rowInfo').textContent=`Ряд ${row}: ${fire(row)?'вогнетривка':'червона'}, цілих ${full}, половинок ${half}. ${notes.join(', ')}.`;
}

/* ---------- матеріали ---------- */
let list=[];
function calc(){
  const n={vf:0,vh:0,cf:0,ch:0};
  rows.forEach((bs,i)=>bs.forEach(b=>n[(fire(i+1)?'v':'c')+(b.dx+b.dy===3?'f':'h')]++));
  const vn=n.vf+n.vh/2,cn=n.cf+n.ch/2,buy=x=>Math.ceil(x*1.05/10)*10,k=(vn+cn)/350;
  const m=meters,red=buy(cn)+65*m;
  list=[['Цегла вогнетривка',buy(vn),'шт',50],['Цегла червона'+(m?' (з комином)':''),red,'шт',7],
    ['Мертель',Math.ceil(7*k),'мішків',125],['Цемент',Math.ceil(.375+.5*m),'мішків',140],['Пісок',Math.ceil((45+40*m)/100)/10,'т',300],
    ['Дріт 2 мм',40,'м',6],['Кутник 40 мм',1.5,'м',75],['Колосник',1,'шт',370],['Шибер',1,'шт',650],
    ['Дверцята топкові',1,'шт',1800],['Дверцята піддувальні',1,'шт',250],['Дверцята прочистні',1,'шт',250]];
  const f=v=>String(v).replace('.',',');
  $('mat').innerHTML=list.map(([a,q,u])=>`<tr><td>${a}</td><td>${f(q)} ${u}</td></tr>`).join('');
  const sum=list.reduce((s,[,q,,p])=>s+q*p,0);
  $('sum').textContent=`Разом приблизно ${(Math.round(sum/100)*100).toLocaleString('uk-UA')} грн (ціни з нашої програми).`;
  const liters=Math.round((vn+cn)*(C*2*C*RH-250*120*65)/1e6);
  $('detail').textContent=`У моделі: вогнетривкої ${n.vf} цілих і ${n.vh} половинок, червоної ${n.cf} і ${n.ch}. Купувати з запасом 5%. Розчину в швах самої грубки близько ${liters} л (без втрат).`;
}

/* ---------- керування ---------- */
function show(){$('rowN').textContent=`${row} з ${H}`;$('row').max=H;$('row').value=row;draw3d();plan()}
function all(){
  build();$('hN').textContent=`${(H*RH/1000).toFixed(2).replace('.',',')} м (${H} рядів)`;
  $('mN').textContent=meters?meters+' м':'без комина';calc();show();
}
const stop=()=>{clearInterval(timer);timer=0;$('play').textContent='▶ Скласти по рядах'};
$('row').oninput=e=>{stop();row=+e.target.value;show()};
$('h').oninput=e=>{stop();H=+e.target.value;row=H;all();view()};
$('m').oninput=e=>{meters=+e.target.value;$('mN').textContent=meters?meters+' м':'без комина';calc()};
for(const id of ['cut','smoke'])$(id).onclick=()=>{
  if(id==='cut')cut=!cut;else{smoke=!smoke;if(smoke){cut=true;row=H}}
  $('cut').setAttribute('aria-pressed',cut);$('smoke').setAttribute('aria-pressed',smoke);show();
};
$('play').onclick=()=>{
  if(timer)return stop();
  if(row>=H)row=0;
  $('play').textContent='⏸ Пауза';
  const step=()=>{row++;show();if(row>=H)stop()};step();if(row<H)timer=setInterval(step,450);
};
let tt;const toast=t=>{const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),2200)};
$('copy').onclick=()=>{
  const t='Грубка, матеріали:\n'+list.map(([a,q,u])=>`• ${a}: ${String(q).replace('.',',')} ${u}`).join('\n');
  navigator.clipboard.writeText(t).then(()=>toast('Скопійовано'),()=>toast('Не вдалося скопіювати'));
};
window.grubka={voids,get rows(){return rows},get H(){return H}};
all();ren.setSize(box.clientWidth,box.clientHeight);cam.aspect=box.clientWidth/box.clientHeight;cam.updateProjectionMatrix();view();
})();
