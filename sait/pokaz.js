/* Живий показ програми на головній: грубка повільно крутиться, сама міняє розмір, комин і дим. Торкнулись: далі керує людина.
   Дані: pokaz-data.js (робить sait-tools/pokaz-bake.js). */
(function(){
const root=document.getElementById('pokaz');if(!root)return;
const q=s=>root.querySelector(s),all=s=>[...root.querySelectorAll(s)],calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const load=u=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=no;document.head.append(s)});
let begun=false;const begin=()=>{if(begun)return;begun=true;Promise.all([load('three.min.js'),load('pokaz-data.js')]).then(start).catch(()=>root.classList.add('no3d'))};
if(window.IntersectionObserver)new IntersectionObserver((e,o)=>{if(e.some(x=>x.isIntersecting)){o.disconnect();begin()}},{rootMargin:'500px'}).observe(root);else begin();

function start(){
const T=window.THREE,S=window.POKAZ,view=q('.zpv');let ren;
try{ren=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})}catch(e){return root.classList.add('no3d')}
const st={L:1100,e:8,c:'front',smoke:false},cache={};
const data=()=>{const k=[st.L,st.e,st.c].join();if(cache[k])return cache[k];const v=S.V[k];
  return cache[k]={L:st.L,W:S.W,H:v.H,top:v.t,cx:v.c[0],cy:v.c[1],clip:S.clip,path:v.p,rows:v.r.map((n,j)=>{const R=S.rows[n],z=v.z[j],b=[];for(let i=0;i<R.b.length;i+=7){const a=R.b.slice(i,i+7);b.push([a[0],a[1],a[2]+z,a[3],a[4],a[5],0,a[6]])}
    return {z,b,w:R.w||[],i:R.i.map(o=>{const c={...o};for(const k of ['z0','z1'])if(k in c)c[k]+=z;return c})}})}};
let D=data(),row=D.rows.length;
/* ---------- сцена ---------- */
ren.setPixelRatio(Math.min(devicePixelRatio||1,2));ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.shadowMap.autoUpdate=false;ren.toneMapping=T.NeutralToneMapping||T.ACESFilmicToneMapping;ren.toneMappingExposure=1.05;view.prepend(ren.domElement);ren.domElement.style.touchAction='pan-y';
const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const scene=new T.Scene();scene.background=canvas(256,256,(g,w,h)=>{g.fillStyle='#17110d';g.fillRect(0,0,w,h);const l=g.createRadialGradient(w/2,h*.45,10,w/2,h*.45,w*.7);l.addColorStop(0,'#6a4631');l.addColorStop(.55,'#35241b');l.addColorStop(1,'#17110d');g.fillStyle=l;g.fillRect(0,0,w,h)});
const cam=new T.PerspectiveCamera(30,1,50,40000);
scene.add(new T.HemisphereLight('#fff3e4','#5b4030',1.5));
const sun=new T.DirectionalLight('#ffe2bd',3.1);sun.position.set(-1900,3300,2300);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=6;Object.assign(sun.shadow.camera,{left:-1700,right:1700,top:2300,bottom:-1500,near:500,far:8000});scene.add(sun);
const rim=new T.DirectionalLight('#dfe4ff',.6);rim.position.set(2200,1500,-2000);scene.add(rim);
const wood=canvas(1024,1024,(g,w)=>{for(let i=0;i<8;i++){const c=rnd()*14;g.fillStyle=`rgb(${122+c},${84+c},${54+c})`;g.fillRect(0,i*128,w,128);for(let k=0;k<60;k++){g.fillStyle=`rgba(60,34,18,${rnd()*.13})`;g.fillRect(rnd()*w-200,i*128+rnd()*126,200+rnd()*600,1+rnd()*2)}g.fillStyle='#3a2414';g.fillRect(0,i*128,w,4);g.fillRect(rnd()*w,i*128,4,128)}});wood.anisotropy=8;
const floor=new T.Mesh(new T.CylinderGeometry(1500,1500,40,72),new T.MeshStandardMaterial({map:wood,roughness:.75}));floor.position.y=-20;floor.receiveShadow=true;scene.add(floor);
const fire=new T.PointLight('#ff7a22',0,1900,1.1);scene.add(fire);
const P=(x,y,z)=>new T.Vector3(y-D.W/2,z,D.L/2-x);
const skin=(n)=>canvas(256,128,(g,w,h)=>{g.fillStyle='#e9e6e2';g.fillRect(0,0,w,h);for(let i=0;i<26;i++){const r=14+rnd()*46,x=rnd()*w,y=rnd()*h,l=g.createRadialGradient(x,y,0,x,y,r),d=rnd()<.5;l.addColorStop(0,d?'rgba(150,120,100,.13)':'rgba(255,255,255,.3)');l.addColorStop(1,d?'rgba(150,120,100,0)':'rgba(255,255,255,0)');g.fillStyle=l;g.fillRect(0,0,w,h)}
  for(let i=0;i<620;i++){g.fillStyle=rnd()<.6?`rgba(80,50,34,${rnd()*.26})`:`rgba(255,250,240,${rnd()*.45})`;g.fillRect(rnd()*w,rnd()*h,1+rnd()*2.4,1+rnd()*1.6)}for(let i=0;i<7+n;i++){g.fillStyle='rgba(60,36,24,.45)';g.fillRect(rnd()*w,rnd()*h,3+rnd()*9,1.5)}});
const brickM=[0,1,2].map(n=>{const t=skin(n);return new T.MeshStandardMaterial({map:t,bumpMap:t,bumpScale:1.2,roughness:.92})}),mortM=new T.MeshStandardMaterial({color:'#94866f',roughness:1}),ironM=new T.MeshStandardMaterial({color:'#2b2c2f',roughness:.5,metalness:.55}),iron2=new T.MeshStandardMaterial({color:'#3d3f43',roughness:.42,metalness:.6}),steel=new T.MeshStandardMaterial({color:'#c4c7ca',roughness:.35,metalness:.55,side:T.DoubleSide}),knob=new T.MeshStandardMaterial({color:'#d4b27a',roughness:.35,metalness:.5}),coalM=new T.MeshStandardMaterial({color:'#3a2417',roughness:1}),glassM=new T.MeshBasicMaterial({color:'#ff8a34'});
const unit=new T.BoxGeometry(1,1,1),FIRE=['#e8cda2','#e0bf90','#efdab8','#dcb68a','#e6c3a0'],RED=['#b9674d','#ad5a43','#c4775c','#a5533f'];
let build=0,grp=null,sets=[],irons=[],puffs=[],flames=[],curves=[],cutNow=null;
const soft=canvas(64,64,g=>{const l=g.createRadialGradient(32,32,0,32,32,32);l.addColorStop(0,'rgba(255,255,255,1)');l.addColorStop(.4,'rgba(255,255,255,.45)');l.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=l;g.fillRect(0,0,64,64)});
const flameT=canvas(64,128,g=>{for(const [w,h,c] of [[30,120,'rgba(255,90,10,.55)'],[21,92,'rgba(255,160,30,.75)'],[12,58,'rgba(255,240,170,.95)']]){g.fillStyle=c;g.filter='blur(4px)';g.beginPath();g.moveTo(32,126-h);g.quadraticCurveTo(32+w*1.3,100,32,124);g.quadraticCurveTo(32-w*1.3,100,32,126-h);g.fill()}});
function make(cut){
  if(grp){scene.remove(grp);grp.traverse(o=>{if(o.geometry&&o.geometry!==unit)o.geometry.dispose();if(o.isInstancedMesh)o.dispose();if(o.isSprite)o.material.dispose()})}
  grp=new T.Group();scene.add(grp);sets=[];irons=[];puffs=[];flames=[];curves=[];cutNow=cut;const C=D.clip;
  const near=(y,dy)=>cut?(y+dy<=C?null:y<C?[C,dy-(C-y)]:[y,dy]):[y,dy];
  const bl=[[],[],[]],ml=[],ends=[[],[],[],[]];
  D.rows.forEach((R,ri)=>{R.b.forEach((b,i)=>{const [x,y,z,dx,dy,dz,,f]=b,s=near(y,dy);if(s)bl[(i*7+ri*2)%3].push([x,s[0],z,dx,s[1],dz,f,i*3+ri*7+(i>>2)]);
      // постіль під наступний ряд
      const nx=D.rows[ri+1];if(nx&&z+dz>R.z+dz-1){const q=near(y+3,dy-6);if(q)ml.push([x+3,q[0],z+dz-1,dx-6,q[1],Math.max(4,nx.z-z-dz+2)])}
      // вертикальні шви між сусідніми цеглинами
      for(const c of R.b){if(c===b||Math.abs(c[2]-z)>30)continue;const gx=c[0]-x-dx,gy=c[1]-y-dy,y0=Math.max(y,c[1])+3,y1=Math.min(y+dy,c[1]+c[4])-3,x0=Math.max(x,c[0])+3,x1=Math.min(x+dx,c[0]+c[3])-3,h=Math.min(dz,c[5])-1;
        if(gx>1&&gx<14&&y1>y0){const q=near(y0,y1-y0);if(q)ml.push([x+dx-1,q[0],z,gx+2,q[1],h])}
        if(gy>1&&gy<14&&x1>x0){const q=near(y+dy-1,gy+2);if(q)ml.push([x0,q[0],z,x1-x0,q[1],h])}}});
    bl.forEach((l,k)=>ends[k].push(l.length));ends[3].push(ml.length);
    const g=new T.Group();grp.add(g);irons.push(g);R.i.forEach(i=>metal(g,i,near,cut))});
  const inst=(list,mat,col)=>{const m=new T.InstancedMesh(unit,mat,Math.max(1,list.length)),M=new T.Matrix4(),c=new T.Color();list.forEach((b,j)=>{const p=P(b[0]+b[3]/2,b[1]+b[4]/2,b[2]+b[5]/2);M.makeScale(b[4],b[5],b[3]);M.setPosition(p);m.setMatrixAt(j,M);if(col)m.setColorAt(j,c.set((b[6]?FIRE:RED)[b[7]%(b[6]?5:4)]))});m.castShadow=m.receiveShadow=true;m.frustumCulled=false;grp.add(m);return m};
  sets=bl.map((l,k)=>({m:inst(l,brickM[k],true),e:ends[k]}));sets.push({m:inst(ml,mortM),e:ends[3]});
  if(cut)inside();
}
function part(g,x,y,z,dx,dy,dz,mat,near){const s=near?near(y,dy):[y,dy];if(!s)return;const m=new T.Mesh(unit,mat);m.scale.set(s[1],dz,dx);m.position.copy(P(x+dx/2,s[0]+s[1]/2,z+dz/2));m.castShadow=m.receiveShadow=true;g.add(m)}
function metal(g,i,near,cut){const p=(...a)=>part(g,...a,near);
  const door=(y0,y1,z0,z1,sl)=>{p(-20,y0,z0,20,y1-y0,z1-z0,ironM);p(-30,y0+14,z0+14,12,y1-y0-28,z1-z0-28,iron2);for(let k=0;k<sl;k++)p(-34,y0+40,z0+(z1-z0)*(k+1)/(sl+1)-5,6,y1-y0-80,10,ironM);p(-54,y1-34,(z0+z1)/2-24,10,12,48,knob);p(-46,y1-34,(z0+z1)/2-6,30,12,12,iron2);for(const z of [z0+20,z1-44])p(-36,y0-10,z,22,20,24,iron2)};
  if(i.n==='door2'){p(-12,112,i.z0,12,286,i.z1-i.z0,ironM);door(128,382,i.z0+8,i.z0+140,2);door(128,382,i.z0+200,i.z1-8,3)}
  else if(i.n==='ash'||i.n==='fdoor')door(115,395,i.z0,i.z1,2);
  else if(i.n==='glass'){const a=i.z0,h=i.z1-i.z0;p(-22,105,a,22,300,34,ironM);p(-22,105,a+h-34,22,300,34,ironM);p(-22,105,a,22,34,h,ironM);p(-22,371,a,22,34,h,ironM);p(-10,135,a+30,6,240,h-60,glassM);p(-50,376,a+h/2-60,12,14,120,knob)}
  else if(i.n==='grate'){for(let y=i.y0;y<i.y1;y+=32)p(i.x0,y,i.z0,i.x1-i.x0,16,i.z1-i.z0,ironM)}
  else if(i.n==='clean'){const o=i.y===0,y=o?-14:D.W;p(i.x0,y,i.z0,i.x1-i.x0,14,i.z1-i.z0,ironM);p(i.x0+14,o?-22:D.W+14,i.z0+14,i.x1-i.x0-28,8,i.z1-i.z0-28,iron2)}
  else if(i.n==='pipe'){const h=i.z1-i.z0,m=new T.Mesh(new T.CylinderGeometry(i.out/2,i.out/2,h,40,1,true,cut?-Math.PI/2+.0:0,cut?Math.PI*2:Math.PI*2),cut?new T.MeshStandardMaterial({color:'#c4c7ca',transparent:true,opacity:.35,side:T.DoubleSide,depthWrite:false}):steel);m.position.copy(P(i.x,i.y,(i.z0+i.z1)/2));m.castShadow=!cut;g.add(m);if(!cut)for(const f of [.02,.62]){const r=new T.Mesh(new T.CylinderGeometry(i.out/2+5,i.out/2+5,26,40,1,true),steel);r.position.copy(P(i.x,i.y,i.z0+h*f+20));g.add(r)}}
  else if(i.n==='damper')p(Math.max(-55,i.x0),i.y0,i.z0,Math.min(D.L+55,i.x1)-Math.max(-55,i.x0),i.y1-i.y0,7,ironM);
  else if(i.x1)p(i.x0,i.y0,i.z0,i.x1-i.x0,i.y1-i.y0,i.z1-i.z0,ironM)}
function inside(){ // вогонь, дрова, дим
  const y=(D.clip+D.W-65)/2+15,V=(x,z)=>P(x,y,z),mz=(D.path[0][1]);
  for(const [x,yy,z,r] of [[285,330,372,0],[285,385,372,0],[290,358,412,.12]]){const m=new T.Mesh(new T.CylinderGeometry(24,27,230,14),coalM);m.rotation.x=Math.PI/2;m.rotation.z=r;m.position.copy(P(x,yy,z));grp.add(m)}
  for(let k=0;k<7;k++){const s=new T.Sprite(new T.SpriteMaterial({map:flameT,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));s.position.copy(P(200+k*30,325+(k%3)*28,470));s.userData={y:400,k,w:80+(k%3)*22,h:150+(k*37%60)};grp.add(s);flames.push(s)}
  const c=new T.CatmullRomCurve3([...D.path.map(p=>V(p[0],p[1])),P(D.cx,D.cy,D.top+60),P(D.cx,D.cy,D.top+420)],false,'catmullrom',.25);curves=[c];
  const n=110;for(let k=0;k<n;k++){const s=new T.Sprite(new T.SpriteMaterial({map:soft,transparent:true,depthWrite:false}));s.userData={t:k/n,a:k*2.4,r:10+k*13%26};grp.add(s);puffs.push(s)}
}
const hot=new T.Color('#ff7420'),mid=new T.Color('#ffc58a'),cold=new T.Color('#f4f8fb');
/* дріт лежить зверху на ряду: видно на тому ряду, який зараз кладуть */
let wire=null;const wires=n=>{if(wire){wire.removeFromParent();wire=null}if(!build||row>=D.rows.length)return;const R=D.rows[n-1];if(!R.w.length)return;wire=new T.Group();
  for(let i=0;i<R.w.length;i+=4){const [a,b,c,d]=R.w.slice(i,i+4);part(wire,Math.min(a,c)-4,Math.min(b,d)-4,R.z+131,Math.abs(c-a)+8,Math.abs(d-b)+8,11,wireM)}grp.add(wire)};
const wireM=new T.MeshStandardMaterial({color:'#ffffff',roughness:.4,emissive:'#aeb8be'});
const reveal=()=>{const n=Math.max(1,Math.min(row,D.rows.length));sets.forEach(s=>s.m.count=s.e[n-1]);irons.forEach((g,k)=>g.visible=k<n);wires(n);ren.shadowMap.needsUpdate=true};
/* ---------- зміна розміру: грубка плавно витягується ---------- */
let stretch=null;
function apply(ch){const a=D;Object.assign(st,ch);D=data();row=D.rows.length;build=0;make(st.smoke);reveal();
  if(!calm&&(a.L!==D.L||a.top!==D.top))stretch={t:0,z:a.L/D.L,y:a.top/D.top};labels()}
/* ---------- камера ---------- */
const TOP=Math.max(...Object.values(S.V).map(v=>v.t)),turn={a:-.66,p:.2,v:0};let dist=0,ty=0,drag=null,wasSmoke=false;
const want=()=>{const t=Math.tan(cam.fov*Math.PI/360),H=D.top*.55+TOP*.45+560;const k=Math.max(H/2/t,(D.L*.5+1100)/2/t/cam.aspect)*1.06;return build?[k*.8,D.rows[Math.min(row,D.rows.length)-1].z*.6+150]:[k,(D.top+120)*.5-170]};
function aim(k){const [d,y]=want();dist+=(d-dist)*k;ty+=(y-ty)*k;const c=Math.cos(turn.p);cam.position.set(Math.sin(turn.a)*c*dist,ty+Math.sin(turn.p)*dist,Math.cos(turn.a)*c*dist);cam.lookAt(0,ty,0)}
function size(){const w=view.clientWidth,h=view.clientHeight;if(!w||!h)return;ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();aim(1)}
new ResizeObserver(size).observe(view);
const el=ren.domElement;el.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY};turn.v=0;el.setPointerCapture(e.pointerId);if(e.pointerType==='mouse')hand()});
el.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)>2)hand();drag={x:e.clientX,y:e.clientY};turn.v=-dx*.009;turn.a+=turn.v;turn.p=Math.max(.02,Math.min(.75,turn.p+dy*.004))});
for(const n of ['pointerup','pointercancel'])el.addEventListener(n,()=>drag=null);
/* ---------- сценарій показу ---------- */
const MOVES=[
 [4.5,'Крутіть грубку пальцем','',{}],
 [3.2,'Міняйте довжину','L',{L:1300}],[3.2,'Міняйте довжину','L',{L:700}],
 [3.2,'Міняйте висоту','e',{e:9}],[3.2,'Міняйте висоту','e',{e:6}],[2.6,'Міняйте висоту','e',{e:8,L:1100}],
 [3.8,'Вибирайте комин','c',{c:'brick'}],[3.8,'Вибирайте комин','c',{c:'back'}],[2.6,'Вибирайте комин','c',{c:'front'}],
 [9,'Дивіться, як іде дим','smoke',{smoke:true}],
 [11.5,'Складайте ряд за рядом','rows',{smoke:false},'build']];
let demo=!calm,step=-1,left=0;
const cap=q('.zpc'),glow=k=>all('[data-g]').forEach(g=>g.classList.toggle('on',g.dataset.g===k));
function say(t){if(cap.textContent===t)return;cap.classList.remove('in');cap.textContent=t;if(t){void cap.offsetWidth;cap.classList.add('in')}}
function next(){step=(step+1)%MOVES.length;const [s,t,g,ch,b]=MOVES[step];left=s;say(t);glow(g);if(Object.keys(ch).length)apply(ch);if(b)stack()}
function stack(){row=1;build=.35;reveal()}
function hand(){if(demo){demo=false;say('');glow('');q('.zpa').hidden=false}}
const cm=v=>Math.round(v/10);
function labels(){all('[data-k]').forEach(b=>b.setAttribute('aria-pressed',String(String(st[b.dataset.k])===b.dataset.v)));q('[data-a=smoke]').setAttribute('aria-pressed',String(st.smoke));q('.zpz').textContent=`51 × ${cm(D.L)} × ${cm(D.H)} см`}
root.addEventListener('click',e=>{const b=e.target.closest('[data-k],[data-a]');if(!b)return;
  if(b.dataset.a==='demo'){demo=true;step=-1;left=0;b.hidden=true;return}
  hand();if(b.dataset.a==='smoke')return apply({smoke:!st.smoke});if(b.dataset.a==='rows'){if(st.smoke)apply({smoke:false});return stack()}
  apply({[b.dataset.k]:b.dataset.k==='c'?b.dataset.v:+b.dataset.v})});
/* ---------- кадр ---------- */
let on=true,last=0,tm=0;if(window.IntersectionObserver)new IntersectionObserver(e=>{on=e[e.length-1].isIntersecting}).observe(view);
function draw(now){requestAnimationFrame(draw);if(!on||document.hidden||!view.clientWidth)return;const dt=Math.min(.05,(now-last)/1000);last=now;tm+=dt;
  if(demo&&!drag){left-=dt;if(left<=0)next()}
  if(build){build-=dt;if(build<=0){row++;const w=D.rows[row-1].w.length;build=row>=D.rows.length?0:w?.55:.24;reveal();if(demo)say(w?'У каналах кладемо дріт':'Складайте ряд за рядом')}}
  q('.zpr').textContent=row<D.rows.length?`Ряд ${row}${D.rows[row-1].w.length?' · дріт':''}`:'';
  if(stretch){stretch.t=Math.min(1,stretch.t+dt/1.1);const k=1-Math.pow(1-stretch.t,3);grp.scale.set(1,stretch.y+(1-stretch.y)*k,stretch.z+(1-stretch.z)*k);ren.shadowMap.needsUpdate=true;if(stretch.t===1)stretch=null}
  if(!drag){
    if(build)turn.p+=(.62-turn.p)*Math.min(1,dt*1.5);else if(demo||turn.up)turn.p+=(.2-turn.p)*Math.min(1,dt*1.2);turn.up=!!build||turn.up&&turn.p>.22; // ряди видно зверху
    if(st.smoke&&(demo||!wasSmoke||turn.to)){ // розріз видно лише з одного боку: підводимо туди й ледь гойдаємо
      if(!wasSmoke)turn.to=true;const g=-1.25+(calm?0:Math.sin(tm*.35)*.22);let d=(g-turn.a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;turn.a+=d*(calm?1:Math.min(1,dt*1.6))}
    else if(Math.abs(turn.v)>.0005){turn.a+=turn.v;turn.v*=.94}
    else if(demo)turn.a+=dt*.2}
  else turn.to=turn.up=false;
  wasSmoke=st.smoke;
  if(st.smoke&&curves[0]){for(const s of puffs){const u=s.userData;u.t=(u.t+dt*.055)%1;const t=u.t;s.position.copy(curves[0].getPointAt(t));s.position.x+=Math.sin(u.a+t*30)*u.r;s.position.y+=Math.cos(u.a*1.7+t*26)*u.r*.6;s.scale.setScalar(95+t*50);t<.35?s.material.color.lerpColors(hot,mid,t/.35):s.material.color.lerpColors(mid,cold,(t-.35)/.65);s.material.opacity=.85*Math.min(1,t*14,(1-t)*9)}
    for(const s of flames){const u=s.userData,k=.82+.2*Math.sin(tm*9+u.k*1.7)+.1*Math.sin(tm*17+u.k);s.scale.set(u.w,u.h*k,1);s.position.y=u.y+u.h*k/2-22}
    fire.position.copy(P(290,250,520));fire.intensity=1500+260*Math.sin(tm*11)+160*Math.sin(tm*23)}else fire.intensity=0;
  aim(calm?1:Math.min(1,dt*2));ren.render(scene,cam)}
make(false);reveal();labels();size();if(calm)q('.zpa').hidden=true;requestAnimationFrame(draw);root.classList.add('ok');
}
})();
