/* Порядовка грубки «на два кирпича» (ширина 51 см), як її кладе Анатолій.
   x: від дверцят углиб, y: ширина, z: висота, усе в мм.
   Низ і топка ложком (плазом), канали на ребро, зверху знову ложком. */
(root=>{
const B=510,BL=250,BW=120,BH=65,J=10,FL=73,ED=128,E=65; // FL, ED: висота ряду ложком і на ребро зі швом
const CY0=222.5,CY1=287.5;                               // повздовжня перегородка

/* відрізок a..b цілими цеглинами; перша довжиною first; різані не коротші за 6 см */
function run(a,b,first){
  const out=[];let p=a,n=first||BL;
  while(b-p>0.5){let l=Math.min(n,b-p);const rest=b-p-l-J;
    if(rest>0&&rest<60)l-=70-rest;
    out.push([p,l]);p+=l+J;n=BL}
  return out;
}
function build(o){
  const L=o.L,ne=o.edge,nt=o.tops||2,back=o.comin==='back',door=o.door,rows=[];
  // зони каналів від комина: передня вгору в комин, широка вниз, далі задні вгору
  const n=o.pairs,free=L-(n+1)*E,dir={3:[1,-1,1],4:[1,-1,1,1],5:[1,-1,-1,1,1]}[n];
  let w={4:[203,250,161,161],5:[1,1,1,1,1]}[n];
  if(n===3){const rear=Math.min(free*.4,220);w=[(free-rear)*.45,(free-rear)*.55,rear]}
  const sum=w.reduce((a,b)=>a+b);
  let p=E;const zones=w.map((k,i)=>{const z={a:p,b:p+free*k/sum,dir:dir[i]};p=z.b+E;return z});
  const parts=zones.slice(1).map((z,i)=>({a:zones[i].b,b:z.a,low:i===0||(dir[i]<0&&dir[i+1]<0),top:i!==0})); // low/top: де перегородку пропускаємо
  const up=dir.lastIndexOf(-1)+1,open=zones[up].a,first=12,last=11+ne;
  const zOf=r=>r<=12?(r-1)*FL:r<=last+1?11*FL+(r-12)*ED:r<=last+nt+1?11*FL+ne*ED+(r-last-1)*FL:(11+nt)*FL+ne*ED+(r-last-nt-1)*ED;
  const fire=r=>o.mat==='all'?true:r>=5&&r<=11;
  const row=r=>{const R={r,z:zOf(r),b:[],iron:[],wire:[],kind:'',todo:[],vid:null};rows.push(R);return R};
  const put=(R,x,y,dx,dy,dz,dzOff)=>R.b.push({x,y,z:R.z+(dzOff||0),dx,dy,dz,len:Math.max(dx,dy),cut:Math.max(dx,dy)<BL-1,fire:fire(R.r)});
  /* перебираємо довжину першої цеглини: шви не над швами, кожна цеглина має на чому лежати, менше різання */
  let avoid=[]; // де в сусідньому ряду пройде поперечна перегородка
  const best=(R,a,b,c,w,ax)=>{
    const q=ax==='x'?['x','dx','y','dy']:['y','dy','x','dx'],below=[],iron=[];
    for(const T of rows.slice(-3,-1))for(const p of T.b)if(Math.abs(R.z-p.z-p.dz)<45&&Math.min(c+w,p[q[2]]+p[q[3]])-Math.max(c,p[q[2]])>20)below.push([p[q[0]],p[q[0]]+p[q[1]]]);
    if(R.r===10&&ax==='y')iron.push(1); // над дверцятами тримає кутник
    let win=null;
    for(const f of [250,120,185,155,215,90,230,200,170,140,105,75]){if(f>b-a&&f!==250)continue;const v=run(a,b,f);let cost=f===250?0:f===120?3:6;
      for(const [s,l] of v){if(l<BL-1)cost+=4;if(l<100)cost+=6;
        if(below.length&&!iron.length){let on=0;for(const [p0,p1] of below)on+=Math.max(0,Math.min(s+l,p1)-Math.max(s,p0));const k=on/l;if(k<.35)cost+=400*(.4-k)}
        if(s>a+1){const j=s-J/2;for(const [p0,p1] of below)for(const e of [p0-J/2,p1+J/2])if(e>20&&Math.abs(e-j)<45)cost+=(45-Math.abs(e-j))*.6;
          if(ax==='x'&&w===E)for(const e of avoid)if(Math.abs(e-j)<45)cost+=(45-Math.abs(e-j))*.6}}
      if(!win||cost<win.cost)win={cost,v}}
    return win.v};
  const alongX=(R,a,b,y,w,h)=>best(R,a,b,y,w,'x').forEach(([s,l])=>put(R,s,y,l,w,h));
  const alongY=(R,a,b,x,w,h)=>best(R,a,b,x,w,'y').forEach(([s,l])=>put(R,x,s,w,l,h));
  const headers=(R,a,b,y0,y1)=>{let x=a;while(b-x>0.5){let w=Math.min(BW,b-x);const rest=b-x-w-J;if(rest>0&&rest<40)w-=50-rest;
    for(const [s,l] of run(y0,y1)){put(R,x,s,w,l,BH);if(w<BW-1)R.b[R.b.length-1].cut=true}x+=w+J}};

  /* ряд ложком: стінки в півцеглини; opening: проріз дверцят; inFrom: з якого x середина закладена */
  const flat=(r,opening,inFrom)=>{const R=row(r);R.kind='ложком';
    if(r%2){alongX(R,0,L,0,BW,BH);alongX(R,0,L,B-BW,BW,BH);
      if(!opening)put(R,0,130,BW,BL,BH);put(R,L-BW,130,BW,BL,BH)}
    else{if(opening){put(R,0,0,BW,BW,BH);put(R,0,B-BW,BW,BW,BH)}else alongY(R,0,B,0,BW,BH);
      alongY(R,0,B,L-BW,BW,BH);alongX(R,130,L-130,0,BW,BH);alongX(R,130,L-130,B-BW,BW,BH)}
    if(inFrom!=null){if(r%2){alongX(R,inFrom,L-130,130,BW,BH);alongX(R,inFrom,L-130,260,BW,BH,BW)}else headers(R,inFrom,L-130,130,380)}
    return R};
  const grateEnd=440;
  let R=flat(1,false,130);R.todo=['Перший ряд суцільний. Перевір рівень і кути.'];R.vid=10;
  R=flat(2,false,130);R.todo=['Другий ряд теж суцільний, шви перекриваємо.','Став маяки, щоб грубка вийшла рівна.'];R.vid=41;
  const comb=door==='razom';
  R=flat(3,true,grateEnd);R.todo=['Спереду лишаємо місце на попіл, ззаду закладаємо.',comb?'Постав дверцята, вирівняй їх і закріпи дротом.':'Постав дверцята піддувала, закріпи дротом.'];R.vid=69;
  R.iron.push(comb?{n:'door2',z0:R.z,z1:zOf(10)}:{n:'ash',z0:R.z,z1:zOf(5)});
  R=flat(4,true,grateEnd);R.todo=['Піднімаємо попільник, ззаду закладаємо.'];R.vid=180;
  R=flat(5,comb,grateEnd);R.todo=[o.mat==='all'?'':'Звідси починаємо вогнетривку.','Низ топки. Поклади рушту, навколо зазор 5–10 мм.'];R.vid=223;
  if(!comb)R.iron.push({n:'angle',x0:10,x1:50,y0:70,y1:440,z0:R.z-6,z1:R.z});
  R.iron.push({n:'grate',x0:135,x1:grateEnd-5,y0:135,y1:375,z0:R.z+BH-22,z1:R.z+BH});
  for(let r=6;r<=9;r++){R=flat(r,!(door==='okremo'&&r===9),null);R.todo=[`Стінки топки, ряд ${r-5} з 4.`];R.vid=242;
    if(r===9&&door==='okremo')R.iron.push({n:'angle',x0:10,x1:50,y0:70,y1:440,z0:R.z-6,z1:R.z});
    if(r===6&&!comb){R.iron.push({n:door==='sklo'?'glass':'fdoor',z0:R.z,z1:zOf(door==='sklo'?10:9)});R.todo.push('Постав топкові дверцята, закріпи дротом.')}
    if(r===9)R.todo.push('Зачисти топку, потім сюди не долізеш.')}
  /* перекриття топки: цегла на ребро, ребро до ребра */
  R=row(10);R.kind='перекриття на ребро';R.vid=299;
  R.todo=['Кутник над дверцятами, на нього передню стінку ложком.','Перекриваємо топку: цегла на ребро, ребро до ребра. Половина цеглини лежить на стінці, половина висить, стик посередині.','Не навантажуй, доки не притисне наступний ряд і не схопиться розчин.',(back?'Спереду':'Ззаду')+' лишаємо отвір, звідти дим піде в канали.'];
  R.iron.push({n:'angle',x0:5,x1:45,y0:60,y1:450,z0:R.z-6,z1:R.z},{n:'angle',x0:70,x1:110,y0:60,y1:450,z0:R.z-6,z1:R.z});
  alongY(R,0,B,0,BW,BH);
  const cover=x=>{put(R,x,0,E,BL,BW);put(R,x,260,E,BL,BW)};
  // перекриття ca..cb, отвір у канали oa..ob (комин ззаду: усе дзеркально)
  const oa=back?130:open,ob=back?L-open:L,ca=back?L-open:130,cb=back?L:open;
  const cnt=Math.floor((cb-ca+5)/70),pitch=(cb-ca-E)/(cnt-1);for(let i=0;i<cnt;i++)cover(ca+i*pitch);
  const strips=parts.filter((q,i)=>i>=up).map(q=>back?L-q.b:q.a); // опора під перегородку між підйомними каналами
  strips.forEach(cover);
  let s=back?oa:oa+J;for(const q of [...strips,null]){const e=q===null?(back?ob-J:ob):q-J;if(e-s>20)for(const y of [0,B-E])alongX(R,s,e,y,E,BW);s=q+E+J}
  if(!back)alongY(R,E+J,B-E-J,L-E,E,BW);
  R=row(11);R.kind='ложком спереду';R.todo=['Другий ряд передньої стінки ложком.','Розчином вирівняй низ під канали.'];R.vid=299;
  alongY(R,0,B,0,BW,BH,BW);
  R.iron.push({n:'mortar',x0:back?ca:BW+J,x1:cb,y0:0,y1:B,z0:zOf(10)+BW,z1:zOf(12)-4});

  /* канали на ребро */
  for(let r=first;r<=last;r++){R=row(r);R.kind='на ребро';const odd=r%2===0,i=r-first,low=i<2,top=r>last-2;
    const here=parts.filter(q=>!(q.low&&low)&&!(q.top&&top));
    const through=i>=2&&i%2===0; // поперечна перегородка проходить крізь бокові стінки, торці видно збоку
    avoid=through||i===0?[]:parts.flatMap(q=>[q.a-J/2,q.b+J/2]);
    const seg=(y,x0,x1)=>{let a=x0;for(const q of through?[...here,null]:[null]){alongX(R,a,q?q.a-J:x1,y,E,BW);if(q)a=q.b+J}};
    if(odd){seg(0,0,L);seg(B-E,0,L);alongY(R,E+J,B-E-J,0,E,BW);alongY(R,E+J,B-E-J,L-E,E,BW)}
    else{alongY(R,0,B,0,E,BW);alongY(R,0,B,L-E,E,BW);seg(0,E+J,L-E-J);seg(B-E,E+J,L-E-J)}
    seg(CY0,E+J,L-E-J);
    for(const q of here)if(through)alongY(R,0,B,q.a,E,BW);else{put(R,q.a,E+J,E,CY0-E-2*J,BW);put(R,q.a,CY1+J,E,B-E-CY1-2*J,BW)}
    R.wire=[[E/2,E/2,L-E/2,E/2],[L-E/2,E/2,L-E/2,B-E/2],[L-E/2,B-E/2,E/2,B-E/2],[E/2,B-E/2,E/2,E/2],...here.filter((q,k)=>k%2===r%2||here.length===1).map(q=>[q.a+E/2,E/2,q.a+E/2,B-E/2])];
    R.todo=[];R.vid=348;
    if(i===0){R.todo.push('Далі цегла йде на ребро: починаються канали. Кожен канал подвійний, посередині перегородка.');R.vid=307}
    if(low)R.todo.push('Між опускним каналом і каналом у комин лишаємо прохід унизу.');
    if(!low&&!top)R.todo.push('Канали йдуть рівно вгору, перевʼязуй кожен ряд.');
    if(top){R.todo.push('Перевал: поперечні перегородки біля підйомних каналів уже не кладемо, дим переходить і йде вниз.');R.vid=544}
    R.todo.push('Поклади дріт 2 мм по колу і поперек.')}

  /* верх ложком, отвір під комин у передньому каналі */
  const hx0=BW,hx1=Math.min(zones[0].b,BW+190);
  for(let k=0;k<nt;k++){R=row(last+1+k);R.kind='перекриття ложком';R.vid=k?610:598;
    R.todo=[`Перекриття, ряд ${k+1} з ${nt}: цегла ${k%2?'вздовж':'поперек'}${k?', шви перекриваємо':''}.`,'Лишаємо отвір під комин.'];
    if(k%2){alongY(R,0,B,0,BW,BH);alongX(R,130,L,0,BW,BH);alongX(R,130,L,B-BW,BW,BH);alongX(R,hx1+J,L,130,BW,BH);alongX(R,hx1+J,L,260,BW,BH)}
    else{put(R,0,130,BW,BL,BH);alongX(R,0,hx1,0,BW,BH);alongX(R,0,hx1,B-BW,BW,BH);headers(R,hx1+J,L,0,B)}}
  R.todo.push('Поклади рамку шибера, вона має добре лягти на цеглу.','У шибері має бути отвір щонайменше 15×15 мм.');
  const cx=Math.max(162.5,(hx0+hx1)/2),x0=cx-162.5,x1=cx+162.5,y0=B/2-162.5,y1=B/2+162.5;
  R.iron.push(back?{n:'damper',x0:cx-90,x1:cx+90,y0:-110,y1:B/2+110,z0:R.z+BH,z1:R.z+BH+7,hx:cx,hy:B/2-60}:{n:'damper',x0:-110,x1:cx+110,y0:165,y1:345,z0:R.z+BH,z1:R.z+BH+7,hx:cx-60,hy:B/2});
  for(let k=0;k<2;k++){R=row(last+nt+1+k);R.kind='комин на ребро';R.vid=644;R.todo=['Комин 33×33: чотири цілі цеглини на ребро, торець до боку сусідньої.',k?'Крутимо в інший бік, щоб перекрити шви. Далі ставимо трубу сендвіч 150.':'Перевір, щоб рамка шибера сіла рівно.'];
    if(k){put(R,x1-BL,y0,BL,E,BW);put(R,x1-E,y1-BL,E,BL,BW);put(R,x0,y1-E,BL,E,BW);put(R,x0,y0,E,BL,BW)}
    else{put(R,x0,y0,BL,E,BW);put(R,x1-E,y0,E,BL,BW);put(R,x1-BL,y1-E,BL,E,BW);put(R,x0,y1-BL,E,BL,BW)}
    if(k)R.iron.push({n:'pipe',x:cx,y:B/2,z0:R.z+BW-20,z1:R.z+BW+520,d:150,out:210})}
  if(back)for(const q of rows)if(q.r>=first){q.b.forEach(b=>b.x=L-b.x-b.dx);q.wire=q.wire.map(([a,b,c,d])=>[L-a,b,L-c,d]);
    q.iron.forEach(i=>{if(i.n==='pipe')i.x=L-i.x;else{[i.x0,i.x1]=[L-i.x1,L-i.x0];i.hx=L-i.hx}})}
  rows.forEach(q=>q.todo=q.todo.filter(Boolean));
  return {L,B,rows,zones,parts,open,last,first,back,comin:back?L-cx:cx,H:zOf(last+nt+1),top:zOf(last+nt+1)+2*ED,zOf,grateZ:4*FL+BH,chan:zones.map(z=>({dir:z.dir,l:Math.round(z.b-z.a),w:Math.round(CY0-E),cm2:Math.round(2*(z.b-z.a)*(CY0-E)/100)}))};
}
/* скільки цілих цеглин купити: різані куски розкладаємо по цілих */
function count(m){
  const res={fire:{full:0,cut:0,need:0},red:{full:0,cut:0,need:0}};
  for(const k of ['fire','red']){const bins=[],cuts=[];
    for(const R of m.rows)for(const b of R.b){if(b.fire!==(k==='fire'))continue;if(b.cut){res[k].cut++;cuts.push(b.len)}else res[k].full++}
    cuts.sort((a,b)=>b-a).forEach(l=>{const i=bins.findIndex(v=>v>=l+4);if(i<0)bins.push(BL-l);else bins[i]-=l+4});
    res[k].need=res[k].full+bins.length}
  let wire=0;for(const R of m.rows)for(const [a,b,c,d] of R.wire)wire+=Math.hypot(c-a,d-b)+100;
  res.wire=wire/1000;
  /* вага: шамот 1900, червона 1800, розчин у швах 1800 кг/м³, шви приблизно 17% від обʼєму цегли, залізо 30 кг */
  let kg=30;for(const R of m.rows)for(const b of R.b)kg+=b.dx*b.dy*b.dz/1e9*((b.fire?1900:1800)+.17*1800);
  res.kg=Math.round(kg/50)*50;return res;
}
/* слабкі місця: шов над швом на зовнішніх стінках */
function weak(m){
  const out=[],face=(R,ax,at)=>{const q=ax==='x'?['x','dx','y','dy',m.L]:['y','dy','x','dx',B],j=new Set();
    for(const b of R.b)if(at?Math.abs(b[q[2]]+b[q[3]]-(ax==='x'?B:m.L))<1:b[q[2]]<1)for(const e of [b[q[0]]-J/2,b[q[0]]+b[q[1]]+J/2])if(e>20&&e<q[4]-20)j.add(Math.round(e));return [...j]};
  const F=[['x',0,'лівий бік'],['x',1,'правий бік'],['y',0,'перед'],['y',1,'зад']];
  for(let i=1;i<m.rows.length;i++){const A=m.rows[i-1],R=m.rows[i];if(R.kind.startsWith('комин')||R.r===11||R.r===10)continue;
    for(const [ax,at,name] of F){if(R.r<=10&&R.r>=3&&ax==='y'&&!at)continue; // проріз дверцят, не шов
      const p=face(A,ax,at),n=face(R,ax,at),done=[];for(const e of n)if(p.some(v=>Math.abs(v-e)<20)&&!done.some(d=>Math.abs(d-e)<20)){done.push(e);out.push({r:R.r,name,ax,at,pos:e,z:R.z})}}}
  return out;
}
root.Grubka={build,count,weak,B,E,CY0,CY1};
})(typeof window==='undefined'?globalThis:window);
