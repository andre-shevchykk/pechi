/* Міні-грубка для сайту: проста схема «вгору, вниз, угору». Це НЕ порядовка Анатолія:
   цегла тут лише малюнок, класти за нею не можна. Справжня порядовка живе у повній програмі. */
(function(){
const root=document.getElementById('mini');if(!root)return;
const view=root.querySelector('.mv'),q=s=>root.querySelector(s);
const fail=()=>root.classList.add('no3d');
let gl;try{gl=document.createElement('canvas').getContext('webgl2')}catch(e){}
if(!gl||!window.THREE)return fail();
const T=THREE,S={L:70,H:110,door:'iron'},W=50,t=7,J=.8;let smoke=false,step=0;
let ren;try{ren=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})}catch(e){return fail()}
ren.setPixelRatio(Math.min(devicePixelRatio||1,2));view.prepend(ren.domElement);
const scene=new T.Scene();scene.background=new T.Color('#241b16');
const cam=new T.PerspectiveCamera(32,1,5,3000),ctl=new OrbitControls(cam,ren.domElement);
ctl.enablePan=false;ctl.enableZoom=false;ctl.enableDamping=true;ctl.minPolarAngle=.9;ctl.maxPolarAngle=1.5;
ren.domElement.style.touchAction='pan-y'; // палець угору-вниз гортає сторінку, вбік крутить грубку
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;ctl.autoRotate=!calm;ctl.autoRotateSpeed=1.1;
ctl.addEventListener('start',()=>{ctl.autoRotate=false;q('.mh').hidden=true});
scene.add(new T.HemisphereLight('#fff6ec','#6d5344',2.2));
const sun=new T.DirectionalLight('#ffe6c8',2);sun.position.set(-160,260,220);scene.add(sun);
const floor=new T.Mesh(new T.CylinderGeometry(105,105,3,56),new T.MeshLambertMaterial({color:'#5a4638'}));floor.position.y=-1.5;scene.add(floor);
const fire=new T.PointLight('#ff8a30',0,120,1.2);scene.add(fire);
let grp=new T.Group(),puffs=[],flames=[],curve=null;scene.add(grp);
const lam=(c,o)=>new T.MeshLambertMaterial(Object.assign({color:c},o));
const box=(x0,x1,y0,y1,z0,z1,m)=>{const g=new T.Mesh(new T.BoxGeometry(x1-x0,y1-y0,z1-z0),m);g.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);grp.add(g);return g};
function build(){
  scene.remove(grp);grp.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()});grp=new T.Group();scene.add(grp);puffs=[];flames=[];
  const {L,H}=S,a=-L/2,b=L/2,f=W/2,n=Math.round(H/7),h=H/n,br=[],mort=lam('#b9aa98'),iron=lam('#26262a');
  const dy=[2*h,6*h],dz=13,cut=smoke; // дверцята спереду, у торці
  // ряд цегли вздовж осі: s0..s1, зсув на пів цеглини через ряд
  const run=(s0,s1,r,put)=>{let s=s0,first=r%2?12:24.8;while(s1-s>1.5){let e=Math.min(s1,s+first);if(s1-e<3)e=s1;put(s+J/2,e-J/2);s=e;first=24.8}};
  for(let r=0;r<n;r++){const y0=r*h+J/2,y1=(r+1)*h-J/2,o=r%2,xa=o?a+t:a,xb=o?b-t:b,za=o?-f:-f+t,zb=o?f:f-t;
    run(xa,xb,r,(p,e)=>{br.push([p,e,y0,y1,-f,-f+t]);if(!cut||r<1)br.push([p,e,y0,y1,f-t,f])});
    const door=r>=2&&r<6;
    for(const [u,v] of door?[[za,-dz],[dz,zb]]:[[za,zb]])run(u,v,r,(p,e)=>br.push([a,a+t,y0,y1,p,e]));
    run(za,zb,r,(p,e)=>br.push([b-t,b,y0,y1,p,e]))}
  // шов: тонкі стінки всередині цегли
  const i=.5;box(a+i,b-i,i,H-i,-f+i,-f+t-i,mort);if(!cut)box(a+i,b-i,i,H-i,f-t+i,f-i,mort);
  box(b-t+i,b-i,i,H-i,-f+i,f-i,mort);box(a+i,a+t-i,i,dy[0],-f+i,f-i,mort);box(a+i,a+t-i,dy[1],H-i,-f+i,f-i,mort);
  box(a+i,a+t-i,dy[0],dy[1],-f+i,-dz-i,mort);box(a+i,a+t-i,dy[0],dy[1],dz+i,f-i,mort);
  const im=new T.InstancedMesh(new T.BoxGeometry(1,1,1),lam('#fff'),br.length),m=new T.Matrix4(),c=new T.Color();
  br.forEach((k,j)=>{m.makeScale(k[1]-k[0],k[3]-k[2],k[5]-k[4]);m.setPosition((k[0]+k[1])/2,(k[2]+k[3])/2,(k[4]+k[5])/2);im.setMatrixAt(j,m);
    const v=(Math.sin(j*12.9898)*43758.5453)%1;im.setColorAt(j,c.setHSL(.035+.012*v,.5,.42+.05*v))});grp.add(im);
  // всередині: три ходи, просто як схема
  const x0=a+t,x1=b-t,w=4,cw=(x1-x0-2*w)/3,b1=x0+cw,b2=b1+w+cw,roof=6*h+3,top=H-5,zi=f-t,inn=lam('#c98a5e');
  box(a+1,b-1,top,H+2,-f+1,f-1,lam('#8f4a33'));
  if(cut){box(x0,x1,0,2*h-2,-zi,zi,inn);box(b2,x1,2*h-2,roof,-zi,zi,inn);box(b1,x1,roof,roof+w,-zi,zi,inn);
    const gap=Math.min(13,(top-roof-w)*.34);
    box(b1,b1+w,roof+w,top-gap,-zi,zi,inn);box(b2,b2+w,roof+w+gap,top,-zi,zi,inn);
    const c1=x0+cw/2,c2=b1+w+cw/2,c3=b2+w+cw/2,v=(x,y)=>new T.Vector3(x,y,4),fx=(x0+b2)/2;
    curve=new T.CatmullRomCurve3([v(fx+3,2*h+9),v(c1+1,roof-3),v(c1,roof+w+8),v(c1,top-gap),v((c1+c2)/2,top-gap/2+.5),v(c2,top-gap),v(c2,roof+w+gap),v((c2+c3)/2,roof+w+gap/2),v(c3,roof+w+gap),v(c3,top),v(c3,H+62)],false,'catmullrom',.35);
    grp.add(new T.Mesh(new T.TubeGeometry(curve,140,1.1,8),new T.MeshBasicMaterial({color:'#ffd9b0',transparent:true,opacity:.35})));
    for(let k=0;k<26;k++){const p=new T.Mesh(new T.SphereGeometry(3.1,14,10),new T.MeshBasicMaterial({transparent:true,opacity:.97}));p.userData.t=k/26;grp.add(p);puffs.push(p)}
    for(let k=0;k<5;k++){const p=new T.Mesh(new T.ConeGeometry(3.6,13,12),new T.MeshBasicMaterial({color:k%2?'#ffb43a':'#ff6a1f'}));p.position.set(fx-8+k*4,2*h+5,k%2?6:-3);p.userData.y=2*h-2;grp.add(p);flames.push(p)}
    for(const z of [-5,3,10]){const p=new T.Mesh(new T.CylinderGeometry(2.2,2.2,Math.min(24,b2-x0-4),12),lam('#6b4226'));p.rotation.z=Math.PI/2;p.position.set(fx,2*h,z);grp.add(p)}
    fire.position.set(fx,3.5*h,16);fire.intensity=260}else{curve=null;fire.intensity=0}
  // дверцята
  const X=a-1.6;box(X,a+1,dy[0],dy[1],-dz,dz,iron);
  if(S.door==='glass'){box(X-.8,X,dy[0]+4,dy[1]-4,-dz+4,dz-4,new T.MeshBasicMaterial({color:'#ff8b33'}));box(X-1,X,dy[0]+4,dy[1]-4,-.7,.7,iron)}
  else for(const y of [.3,.5,.7])box(X-1,X,dy[0]+(dy[1]-dy[0])*y-1,dy[0]+(dy[1]-dy[0])*y+1,-dz+4,dz-4,lam('#4a4a50'));
  box(X-3,X,(dy[0]+dy[1])/2-3,(dy[0]+dy[1])/2+3,dz-3,dz-1.6,lam('#a5a5ad'));
  // труба
  const p=new T.Mesh(new T.CylinderGeometry(7,7,62,28,1,true),lam('#b4b8bd',{side:T.DoubleSide,transparent:cut,opacity:cut?.35:1}));p.position.set(b2+w+cw/2,H+33,0);grp.add(p);
}
function fit(reset){const r=view.getBoundingClientRect(),w=r.width,h=r.height;if(!w||!h)return;ren.setSize(w,h,false);cam.aspect=w/h;
  const mid=(S.H+45)/2,d=Math.max((S.H+75)/2/Math.tan(cam.fov*Math.PI/360),62/Math.tan(cam.fov*Math.PI/360)/cam.aspect)*1.06;
  const dir=reset?new T.Vector3(smoke?-.28:-.75,.3,smoke?1:.8):cam.position.clone().sub(ctl.target);
  ctl.target.set(0,mid,0);cam.position.copy(ctl.target).add(dir.normalize().multiplyScalar(d));cam.updateProjectionMatrix();ctl.update()}
const hot=new T.Color('#ff7a2f'),cold=new T.Color('#eef3f7');
let on=true,tm=0,last=0;new IntersectionObserver(e=>{on=e[0].isIntersecting}).observe(view);
function draw(now){requestAnimationFrame(draw);if(!on||document.hidden||!view.clientWidth)return;const dt=Math.min(.05,(now-last)/1000);last=now;tm+=dt;
  if(curve)puffs.forEach(p=>{p.userData.t=(p.userData.t+dt*.075)%1;const k=p.userData.t;p.position.copy(curve.getPointAt(k));p.position.z+=Math.sin(k*40+p.id)*5;p.scale.setScalar(.8+k*.5);p.material.color.lerpColors(hot,cold,Math.min(1,k*1.5))});
  flames.forEach((p,k)=>{const s=.85+.3*Math.sin(tm*7+k*1.9);p.scale.set(1,s,1);p.position.y=p.userData.y+6.5*s});
  ctl.update();ren.render(scene,cam)}
new ResizeObserver(()=>fit(false)).observe(view);
/* кроки */
const steps=[{q:'Яка довжина?',k:'L',o:[[60,'60 см'],[70,'70 см'],[80,'80 см'],[0,'Більша']]},{q:'Яка висота?',k:'H',o:[[90,'90 см'],[110,'110 см'],[130,'130 см'],[0,'Вища']]},{q:'Які дверцята?',k:'door',o:[['iron','Чавунні'],['glass','Зі склом']]}];
const box2=q('.ms');
function ui(){const s=steps[step];q('.mz').textContent=`${S.L} × 50 × ${S.H} см`;
  if(!s){box2.innerHTML='<p class="mn">Готово</p><h2>Ваша грубка</h2><button class="btn call mw" data-s="smoke"></button><p class="mt"></p><button class="ml" data-s="again">Скласти іншу</button>';
    q('[data-s=smoke]').textContent=smoke?'Закрити грубку':'Пустити дим';q('.mt').textContent=smoke?'Від вогню дим іде вгору, потім униз і знову вгору, в трубу. По дорозі він гріє цеглу.':'Натисніть, і стінка відкриється: побачите вогонь і куди йде дим.';return}
  box2.innerHTML=`<p class="mn">Крок ${step+1} з 3</p><h2>${s.q}</h2><div class="mo">${s.o.map(([v,n])=>`<button data-v="${v}" aria-pressed="${String(S[s.k])===String(v)}">${n}</button>`).join('')}</div><p class="mb" hidden>Безкоштовно можна скласти маленьку: до 80 см завдовжки і до 130 см заввишки. Більші розміри будуть у <a href="#povna">повній програмі</a>.</p><div class="mg">${step?'<button class="ml" data-s="back">Назад</button>':''}<button class="btn call" data-s="next">Далі</button></div>`}
box2.addEventListener('click',e=>{const x=e.target.closest('button');if(!x)return;const v=x.dataset.v,a=x.dataset.s;
  if(v==='0'){q('.mb').hidden=false;return}
  if(v){const k=steps[step].k;S[k]=k==='door'?v:+v;build();fit(false);ui();return}
  if(a==='next'){step++;ui()}if(a==='back'){step--;ui()}
  if(a==='again'){step=0;smoke=false;build();fit(true);ui()}
  if(a==='smoke'){smoke=!smoke;if(smoke&&view.getBoundingClientRect().top<0)view.scrollIntoView({block:'start',behavior:calm?'auto':'smooth'});ctl.autoRotate=false;build();fit(true);ui()}});
build();fit(true);ui();requestAnimationFrame(draw);root.classList.add('ok');
})();
