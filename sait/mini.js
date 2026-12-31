/* Одна готова маленька грубка (mini-data.js): покрутити, зазирнути всередину, пройти ряд за рядом. */
(function(){
const root=document.getElementById('mini'),D=window.GRUBKA;if(!root||!D)return;
const q=s=>root.querySelector(s),view=q('.mv'),N=D.rows.length,fail=()=>root.classList.add('no3d');
let row=N,mode='all',ok3=false,play=0;
/* ---------- план ряду ---------- */
const cm=v=>String(Math.round(v/10));
function plan(){const R=D.rows[row-1],L=D.L,B=D.W;let tx='',s=`<svg viewBox="-60 -20 ${L+80} ${B+40}" role="img" aria-label="Ряд ${row}, вигляд зверху"><rect width="${L}" height="${B}" fill="#4a423c"/>`;
  const top=R.b.filter(b=>b[5]===120||!R.b.some(c=>c!==b&&c[2]>b[2]&&c[0]<b[0]+b[3]&&b[0]<c[0]+c[3]&&c[1]<b[1]+b[4]&&b[1]<c[1]+c[4]));
  for(const [x,y,,dx,dy,,cut,fire] of top){s+=`<rect x="${x}" y="${y}" width="${dx}" height="${dy}" rx="4" fill="${fire?'#dcb877':'#c0563a'}" stroke="#3a2015" stroke-width="3"/>`;
    if(cut){const v=dx<dy,X=x+dx/2,Y=y+dy/2,m=Math.max(dx,dy),l=m>=249?Math.min(dx,dy):m;tx+=`<text x="${X}" y="${Y+13}" font-size="38" text-anchor="middle" font-weight="700" paint-order="stroke" stroke-width="10" stroke="${fire?'#dcb877':'#c0563a'}" fill="${fire?'#1d1a18':'#fff'}"${v?` transform="rotate(-90 ${X} ${Y})"`:''}>${cm(l)}</text>`}}
  for(const i of R.i){if(i.n==='grate')for(let y=i.y0;y<i.y1;y+=32)s+=`<rect x="${i.x0}" y="${y}" width="${i.x1-i.x0}" height="16" fill="#9aa0a6"/>`;
    else if(i.n==='angle')s+=`<rect x="${i.x0}" y="${i.y0}" width="${i.x1-i.x0}" height="${i.y1-i.y0}" fill="none" stroke="#111" stroke-width="5" stroke-dasharray="16 10"/>`;
    else if(i.n==='damper'){const a=Math.max(-55,i.x0);s+=`<rect x="${a}" y="${i.y0}" width="${i.x1-a}" height="${i.y1-i.y0}" fill="#333" opacity=".8"/>`}
    else if(i.n==='clean')s+=`<rect x="${i.x0}" y="${i.y===0?-14:B-20}" width="${i.x1-i.x0}" height="34" fill="#9aa0a6"/>`;
    else if(i.n==='pipe')s+=`<circle cx="${i.x}" cy="${i.y}" r="${i.d/2}" fill="none" stroke="#7a7f85" stroke-width="10"/>`}
  if(row>=3&&row<=9)s+='<rect x="-36" y="118" width="32" height="274" fill="#333"/>';
  for(const [a,b,c,d] of R.w)s+=`<path d="M${a} ${b}L${c} ${d}" stroke="#eef1f3" stroke-width="9"/><path d="M${a} ${b}L${c} ${d}" stroke="#6d747b" stroke-width="5"/>`;
  q('.pl').innerHTML=s+tx+'</svg>';q('.rn').textContent=`Ряд ${row} з ${N}`;q('.rt').innerHTML=R.t.map(t=>`<li>${t}</li>`).join('');q('.rs').value=row;q('[data-r="-1"]').disabled=row<2;q('[data-r="1"]').disabled=row>=N}
/* ---------- 3D ---------- */
let show=()=>{};
(function(){
const T=window.THREE;if(!T)return fail();let ren;
try{const g=document.createElement('canvas').getContext('webgl2');if(!g)return fail();ren=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})}catch(e){return fail()}
ok3=true;ren.setPixelRatio(Math.min(devicePixelRatio||1,2));ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.shadowMap.autoUpdate=false;ren.toneMapping=T.NeutralToneMapping||T.ACESFilmicToneMapping;ren.toneMappingExposure=1.02;view.prepend(ren.domElement);
const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const scene=new T.Scene();scene.background=canvas(8,256,(g,w,h)=>{const l=g.createLinearGradient(0,0,0,h);l.addColorStop(0,'#2b221d');l.addColorStop(.7,'#4a3a30');l.addColorStop(1,'#2a201a');g.fillStyle=l;g.fillRect(0,0,w,h)});
const cam=new T.PerspectiveCamera(30,1,50,30000),ctl=new OrbitControls(cam,ren.domElement);
ctl.enablePan=false;ctl.enableZoom=false;ctl.enableDamping=true;ctl.minPolarAngle=.75;ctl.maxPolarAngle=1.52;ren.domElement.style.touchAction='pan-y';
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;ctl.autoRotate=!calm;ctl.autoRotateSpeed=.9;
ctl.addEventListener('start',()=>{ctl.autoRotate=false;q('.mh').hidden=true});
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
let grp=null,sets=[],irons=[],marks=null,puffs=[],flames=[],curves=[],cutNow=null;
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
  marks=new T.Group();grp.add(marks);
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
const hot=new T.Color('#ff7420'),mid=new T.Color('#ffc58a'),cold=new T.Color('#dfe6ec');
show=()=>{const cut=mode==='smoke';if(cut!==cutNow)make(cut);const n=mode==='all'&&!play?N:mode==='smoke'?N:row;
  sets.forEach(s=>s.m.count=s.e[n-1]);irons.forEach((g,k)=>g.visible=k<n);
  for(const m of [...marks.children])marks.remove(m);
  if(mode==='rows'){const R=D.rows[n-1];for(const b of R.b){const e=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(b[4]+3,b[5]+3,b[3]+3)),lineM);e.position.copy(P(b[0]+b[3]/2,b[1]+b[4]/2,b[2]+b[5]/2));marks.add(e)}for(const [a,b,c,d] of R.w)part(marks,Math.min(a,c)-2,Math.min(b,d)-2,R.z+121,Math.abs(c-a)+4,Math.abs(d-b)+4,5,steel)}
  ren.shadowMap.needsUpdate=true};
const lineM=new T.LineBasicMaterial({color:'#ff7a2f'});
function fit(reset){const w=view.clientWidth,h=view.clientHeight;if(!w||!h)return;ren.setSize(w,h,false);cam.aspect=w/h;const t=Math.tan(cam.fov*Math.PI/360),H=D.top+170;
  const d=Math.max(H/2/t,(D.L+330)/2/t/cam.aspect)*1.04,dir=reset?new T.Vector3(...(mode==='smoke'?[-1,.16,.3]:mode==='rows'?[-.62,.62,.72]:[-.62,.24,.8])):cam.position.clone().sub(ctl.target);
  ctl.target.set(0,H*.46,0);cam.position.copy(ctl.target).add(dir.normalize().multiplyScalar(d));cam.updateProjectionMatrix();ctl.update()}
let on=true,last=0,tm=0;if(window.IntersectionObserver)new IntersectionObserver(e=>{on=e[0].isIntersecting}).observe(view);
function draw(now){requestAnimationFrame(draw);if(!on||document.hidden||!view.clientWidth)return;const dt=Math.min(.05,(now-last)/1000);last=now;tm+=dt;
  if(play&&now>play){row++;if(row>=N){row=N;play=0}else play=now+150;show()}
  if(curves[0]){for(const s of puffs){const u=s.userData;u.t=(u.t+dt*.055)%1;const t=u.t;s.position.copy(curves[0].getPointAt(t));s.position.x+=Math.sin(u.a+t*30)*u.r;s.position.y+=Math.cos(u.a*1.7+t*26)*u.r*.6;s.scale.setScalar(70+t*46);t<.35?s.material.color.lerpColors(hot,mid,t/.35):s.material.color.lerpColors(mid,cold,(t-.35)/.65);s.material.opacity=.62*Math.min(1,t*14,(1-t)*9)}
    for(const s of flames){const u=s.userData,k=.82+.2*Math.sin(tm*9+u.k*1.7)+.1*Math.sin(tm*17+u.k);s.scale.set(u.w,u.h*k,1);s.position.y=u.y+u.h*k/2-22}
    fire.position.copy(P(290,250,520));fire.intensity=1500+260*Math.sin(tm*11)+160*Math.sin(tm*23)}else fire.intensity=0;
  ctl.update();ren.render(scene,cam)}
new ResizeObserver(()=>fit(false)).observe(view);
root._3d={fit,spin:v=>ctl.autoRotate=v&&!calm};
if(!calm&&!root.dataset.still){row=1;play=performance.now()+500}
show();fit(true);requestAnimationFrame(draw);root.classList.add('ok')})();
/* ---------- кнопки ---------- */
function set(m){mode=m;play=0;row=m==='rows'?1:N;root.querySelectorAll('[data-m]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.m===m)));q('.pr').hidden=m!=='rows';q('.ps').hidden=m!=='smoke';q('.pa').hidden=m!=='all';if(m==='rows')plan();show();if(root._3d){root._3d.spin(m==='all');root._3d.fit(true)}}
root.addEventListener('click',e=>{const b=e.target.closest('[data-m],[data-r]');if(!b)return;if(b.dataset.m)return set(b.dataset.m);row=Math.max(1,Math.min(N,row+ +b.dataset.r));plan();show()});
q('.rs').max=N;q('.rs').addEventListener('input',e=>{row=+e.target.value;plan();show()});
})();
