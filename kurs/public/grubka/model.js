/* Порядовка грубки «на два кирпича» (ширина 51 см), як її кладе Анатолій.
   x: від дверцят углиб, y: ширина, z: висота, усе в мм.
   Низ і топка ложком (плазом), канали на ребро, зверху знову ложком. */
(root=>{
const B=510,BL=250,BW=120,BH=65,J=10,FL=73,ED=128,E=65; // FL, ED: висота ряду ложком і на ребро зі швом
const GLUE='Потім стягни весь комин: товсто клею, алюмінієві кутики на 4 ріжки, сітка, ще клей, друга сітка і знову клей. Сітка заходить на сітку на 10 см, стики двох шарів не один над одним.';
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
  /* cx, cy: середина комина. cx=0: спереду над дверцятами. Інакше останній канал лягає зверху й веде дим до комина */
  const L=o.L,brick=o.chim==='brick'||o.chim==='dbn',thick=o.chim==='dbn',half=thick?190:162.5,cy=thick?B/2:Math.max(163,Math.min(B-163,o.cy||B/2)),shift=Math.abs(cy-B/2)>20,lay=!!o.cx,nt=o.tops||2,ring=!!o.ring&&!lay&&!thick&&nt===2,door=o.door,rows=[];
  const ne=lay?Math.max(7,o.edge)-2:o.edge; // стоячі ряди каналів; ще 2 ряди займає лежачий канал
  // зони каналів від дверцят: передня вгору, широка вниз, далі задні вгору
  const n=o.pairs,free=L-(n+1)*E,dir={3:[1,-1,1],4:[1,-1,1,1],5:[1,-1,-1,1,1]}[n];
  let w={4:[203,250,161,161],5:[1,1,1,1,1]}[n];
  if(n===3){const rear=Math.min(free*.4,220);w=[(free-rear)*.45,(free-rear)*.55,rear]}
  if(ring){const t=w.slice(1).reduce((a,b)=>a+b);w=[195,...w.slice(1).map(k=>k*(free-195)/t)]} // під кільце комина передній канал 19,5 см
  const sum=w.reduce((a,b)=>a+b);
  let p=E;const zones=w.map((k,i)=>{const z={a:p,b:p+free*k/sum,dir:dir[i]};p=z.b+E;return z});
  const parts=zones.slice(1).map((z,i)=>({a:zones[i].b,b:z.a,low:i===0||(dir[i]<0&&dir[i+1]<0),top:i!==0})); // low/top: де перегородку пропускаємо
  const up=dir.lastIndexOf(-1)+1,open=zones[up].a,first=11,last=10+ne;
  const nc=brick?6:2,lastE=last+(lay?3:0),tot=lastE+nt+nc,zs=[0,0]; // lastE: останній ряд на ребро перед перекриттям
  for(let r=1;r<=tot;r++)zs[r+1]=zs[r]+(r>=10&&r<=last||lay&&(r===last+2||r===last+3)||r>lastE+nt&&!thick?ED:FL);
  const zOf=r=>zs[r];
  const fire=r=>r>=5&&r<=(o.mat==='red'?10:lastE+nt); // основа червона, над шибером теж
  const row=r=>{const R={r,z:zOf(r),b:[],iron:[],wire:[],kind:'',todo:[],vid:null};rows.push(R);return R};
  const put=(R,x,y,dx,dy,dz,dzOff)=>R.b.push({x,y,z:R.z+(dzOff||0),dx,dy,dz,len:Math.max(dx,dy),cut:Math.max(dx,dy)<BL-1,fire:fire(R.r)});
  /* перебираємо довжину першої цеглини: шви не над швами, кожна цеглина має на чому лежати, менше різання */
  let avoid=[]; // де в сусідньому ряду пройде поперечна перегородка
  const best=(R,a,b,c,w,ax)=>{
    const q=ax==='x'?['x','dx','y','dy']:['y','dy','x','dx'],below=[];
    for(const T of rows.slice(-3,-1))for(const p of T.b)if(Math.abs(R.z-p.z-p.dz)<45&&Math.min(c+w,p[q[2]]+p[q[3]])-Math.max(c,p[q[2]])>20)below.push([p[q[0]],p[q[0]]+p[q[1]]]);
    let win=null;
    for(const f of [250,120,185,155,215,90,230,200,170,140,105,75]){if(f>b-a&&f!==250)continue;const v=run(a,b,f);let cost=f===250?0:f===120?3:6;
      for(const [s,l] of v){if(l<BL-1)cost+=4;if(l<100)cost+=6;
        if(below.length){let on=0;for(const [p0,p1] of below)on+=Math.max(0,Math.min(s+l,p1)-Math.max(s,p0));const k=on/l;if(k<.35)cost+=400*(.4-k)}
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
  R=flat(5,comb,grateEnd);R.todo=['Звідси починаємо вогнетривку.','Низ топки. Поклади рушту, навколо зазор 5–10 мм.'];R.vid=223;
  if(!comb)R.iron.push({n:'angle',x0:10,x1:50,y0:70,y1:440,z0:R.z-6,z1:R.z});
  R.iron.push({n:'grate',x0:135,x1:grateEnd-5,y0:135,y1:375,z0:R.z+BH-22,z1:R.z+BH});
  for(let r=6;r<=9;r++){R=flat(r,!(door==='okremo'&&r===9),null);R.todo=[`Стінки топки, ряд ${r-5} з 4.`];R.vid=242;
    if(r===9&&door==='okremo')R.iron.push({n:'angle',x0:10,x1:50,y0:70,y1:440,z0:R.z-6,z1:R.z});
    if(r===6&&!comb){R.iron.push({n:door==='sklo'?'glass':'fdoor',z0:R.z,z1:zOf(door==='sklo'?10:9)});R.todo.push('Постав топкові дверцята, закріпи дротом.')}
    if(r===9)R.todo.push('Зачисти топку, потім сюди не долізеш.')}
  /* перекриття топки: цегла на ребро, ребро до ребра */
  R=row(10);R.kind='перекриття на ребро';R.vid=299;
  R.todo=['Над дверцятами клади цеглу на ребро, на кутник: посередині ціла, з боків по половинці.','Далі впритул перекриваємо топку, теж на ребро, ребро до ребра. Половина цеглини лежить на стінці, половина висить, стик посередині.','Не навантажуй, доки не притисне наступний ряд і не схопиться розчин.','Ззаду лишаємо отвір, звідти дим піде в канали.'];
  R.iron.push({n:'angle',x0:5,x1:45,y0:60,y1:450,z0:R.z-6,z1:R.z});
  put(R,0,0,E,BW,BW);put(R,0,130,E,BL,BW);put(R,0,390,E,BW,BW);
  const cover=x=>{put(R,x,0,E,BL,BW);put(R,x,260,E,BL,BW)};
  const ca=E+J,cb=open; // перекриття ca..cb, далі отвір у канали
  const cnt=Math.floor((cb-ca+5)/70),pitch=(cb-ca-E)/(cnt-1);for(let i=0;i<cnt;i++)cover(ca+i*pitch);
  const strips=parts.filter((q,i)=>i>=up).map(q=>q.a); // опора під перегородку між підйомними каналами
  strips.forEach(cover);
  let s=open+J;for(const q of [...strips,null]){const e=q===null?L:q-J;if(e-s>20)for(const y of [0,B-E])alongX(R,s,e,y,E,BW);s=q+E+J}
  alongY(R,E+J,B-E-J,L-E,E,BW);
  /* отвір під комин у перекритті */
  const fx1=Math.min(zones[0].b,BW+190),cx=lay?Math.max(330,Math.min(L-half,o.cx)):Math.max(half,(BW+fx1)/2);
  const hx0=ring?E:lay?cx-95:BW,hx1=ring?260:lay?cx+95:fx1,hy0=ring?(cy<B/2-20?75:150):shift?Math.max(70,cy-125):130,hy1=ring?(cy>B/2+20?435:360):shift?Math.min(B-70,cy+125):380;
  const middle=(R,r)=>{const h=(o.clean||'both')!=='both'&&holes[r];if(h){alongX(R,E+J,h-CW/2-J/2,CY0,E,BW);alongX(R,h+CW/2+J/2,L-E-J,CY0,E,BW)}
    else if(r===lastE&&(shift||ring)){if(hx0-30-E-J>60)alongX(R,E+J,hx0-30,CY0,E,BW);alongX(R,hx1+(ring?0:20),L-E-J,CY0,E,BW)}else alongX(R,E+J,L-E-J,CY0,E,BW)};
  /* дверці на чистку там, де лежить сажа: на дні каналів і в лежачому каналі. З одного боку: тоді в середній стінці навпроти лишаємо отвір */
  const CW=130,CL=o.clean||'both',holes={[first]:(zones[1].a+zones[1].b)/2};
  if(lay)holes[last+2]=cx>L/2?230:L-230;
  const side=(R,a,b,y)=>{const h=holes[R.r];if(h===undefined||h<a||h>b||CL===(y?'left':'right'))return alongX(R,a,b,y,E,BW);
    alongX(R,a,h-CW/2-J/2,y,E,BW);alongX(R,h+CW/2+J/2,b,y,E,BW);
    R.iron.push({n:'clean',x0:h-CW/2,x1:h+CW/2,y,z0:R.z,z1:R.z+BW});R.cl=true};
  /* канали на ребро */
  for(let r=first;r<=last;r++){R=row(r);R.kind='на ребро';const i=r-first,odd=i%2===0,low=i<2,top=r>last-2;
    const here=parts.filter(q=>!(q.low&&low)&&!(q.top&&top));
    const through=i>=2&&i%2===0; // поперечна перегородка проходить крізь бокові стінки, торці видно збоку
    avoid=through||i===0?[]:parts.flatMap(q=>[q.a-J/2,q.b+J/2]);
    const seg=(y,x0,x1)=>{let a=x0;for(const q of through?[...here,null]:[null]){side(R,a,q?q.a-J:x1,y);if(q)a=q.b+J}};
    if(odd){seg(0,0,L);seg(B-E,0,L);alongY(R,E+J,B-E-J,0,E,BW);alongY(R,E+J,B-E-J,L-E,E,BW)}
    else{alongY(R,0,B,0,E,BW);alongY(R,0,B,L-E,E,BW);seg(0,E+J,L-E-J);seg(B-E,E+J,L-E-J)}
    if(through)seg(CY0,E+J,L-E-J);else middle(R,r);
    for(const q of here)if(through)alongY(R,0,B,q.a,E,BW);else{put(R,q.a,E+J,E,CY0-E-2*J,BW);put(R,q.a,CY1+J,E,B-E-CY1-2*J,BW)}
    R.wire=[[E/2,E/2,L-E/2,E/2],[L-E/2,E/2,L-E/2,B-E/2],[L-E/2,B-E/2,E/2,B-E/2],[E/2,B-E/2,E/2,E/2],...here.filter((q,k)=>k%2===r%2||here.length===1).map(q=>[q.a+E/2,E/2,q.a+E/2,B-E/2])];
    R.todo=[];R.vid=348;
    if(i===0){R.todo.push('Далі цегла йде на ребро: починаються канали. Кожен канал подвійний, посередині перегородка.');R.vid=307}
    if(low)R.todo.push('Між опускним каналом і каналом у комин лишаємо прохід унизу.');
    if(!low&&!top)R.todo.push('Канали йдуть рівно вгору, перевʼязуй кожен ряд.');
    if(top){R.todo.push('Перевал: поперечні перегородки біля підйомних каналів уже не кладемо, дим переходить і йде вниз.');R.vid=544}
    R.todo.push('Поклади дріт 2 мм по колу і поперек.')}

  /* ряд перекриття: k парне поперек, непарне вздовж; отвір x0..x1, y0..y1 */
  const cap=(R,k,x0,x1,y0,y1)=>{
    if(ring){ // як у відео: навколо отвору кільце на ребро, заввишки як два ряди ложком; решту закриваємо ложком
      if(!k){const u=18,e=(x,y,dx,dy)=>{put(R,x,y,dx,dy,BW,u);R.iron.push({n:'mortar',x0:x,x1:x+dx,y0:y+1,y1:y+dy-1,z0:R.z-8,z1:R.z+u})};
        for(const y of [0,B-E])e(0,y,BL,E);e(0,75,E,BL);e(0,335,E,100);
        e(260,0,E,BW);e(260,130,E,BL);e(260,390,E,BW);
        if(cy>=B/2-20)e(75,75,175,E);if(cy<=B/2+20)e(75,370,175,E);
        for(const y of [...(cy>=B/2-20?[75]:[]),...(cy<=B/2+20?[395]:[])])R.iron.push({n:'angle',x0:20,x1:310,y0:y,y1:y+40,z0:R.z+10,z1:R.z+17});
        R.ring=R.b.slice()}
      else R.keep=rows[rows.length-2].ring;
      if(k%2)for(const y of [0,130,260,390])alongX(R,335,L,y,BW,BH);else headers(R,335,L,0,B);
      return}
    if(x0===BW&&y0===130){ // комин спереду посередині
      if(k%2){alongY(R,0,B,0,BW,BH);alongX(R,130,L,0,BW,BH);alongX(R,130,L,B-BW,BW,BH);alongX(R,x1+J,L,130,BW,BH);alongX(R,x1+J,L,260,BW,BH)}
      else{put(R,0,130,BW,BL,BH);alongX(R,0,x1,0,BW,BH);alongX(R,0,x1,B-BW,BW,BH);headers(R,x1+J,L,0,B)}
      return}
    const full=(a,b)=>{if(b-a<=130)alongY(R,0,B,a,b-a,BH);else if(k%2)for(const y of [0,130,260,390])alongX(R,a,b,y,BW,BH);else headers(R,a,b,0,B)};
    const strip=(y,e)=>{const w=e-y;if(w<=130)alongX(R,x0+J,x1,y,w,BH);else if(k%2){const h=(w-J)/2;alongX(R,x0+J,x1,y,h,BH);alongX(R,x0+J,x1,y+h+J,h,BH)}else headers(R,x0+J,x1,y,e)};
    full(0,x0);full(x1+J,L);strip(0,y0-J);strip(y1+J,B)};

  /* комин не спереду: перекриваємо всі канали, крім переднього, і кладемо канал лежачи */
  if(lay){
    R=row(last+1);R.kind='над каналами';R.vid=598;// отвір на всю ширину каналу: цеглу розрізаємо вздовж
    const w0=zones[0].b;alongY(R,0,B,0,E,BH);alongX(R,E+J,w0,0,E,BH);alongX(R,E+J,w0,B-E,E,BH);alongX(R,E+J,w0,CY0,E,BH);headers(R,w0+J,L,0,B);
    for(const b of R.b)if(Math.min(b.dx,b.dy)===E)b.cut=true;
    R.todo=['Перекриваємо всі канали, крім переднього. Над ним отвір на всю ширину каналу, щоб дим не закупорився.','Навколо отвору цегла, розрізана вздовж (6,5 см).','Далі дим іде зверху лежачим каналом до комина.'];
    for(let k=0;k<2;k++){R=row(last+2+k);R.kind='лежачий канал на ребро';avoid=[];
      if(k){alongY(R,0,B,0,E,BW);alongY(R,0,B,L-E,E,BW);alongX(R,E+J,L-E-J,0,E,BW);alongX(R,E+J,L-E-J,B-E,E,BW)}
      else{side(R,0,L,0);side(R,0,L,B-E);alongY(R,E+J,B-E-J,0,E,BW);alongY(R,E+J,B-E-J,L-E,E,BW)}
      middle(R,last+2+k);
      R.wire=[[E/2,E/2,L-E/2,E/2],[L-E/2,E/2,L-E/2,B-E/2],[L-E/2,B-E/2,E/2,B-E/2],[E/2,B-E/2,E/2,E/2]];
      R.todo=[`Лежачий канал, ряд ${k+1} з 2: стінки по колу й перегородка посередині.`,'Поклади дріт 2 мм по колу.']}}

  /* верх ложком з отвором під комин */
  for(let k=0;k<nt;k++){R=row(lastE+1+k);R.kind='перекриття ложком';R.vid=k?610:598;
    if(nt===3&&k===0){ // перший із трьох лише напускаємо
      alongY(R,0,B,0,BW,BH);alongY(R,0,B,L-BW,BW,BH);alongX(R,130,L-130,0,BW,BH);alongX(R,130,L-130,B-BW,BW,BH);
      if(hx0-20-130>60)alongX(R,130,hx0-20,195,BW,BH);if(L-130-hx1-20>60)alongX(R,hx1+20,L-130,195,BW,BH);
      R.todo=['Перекриття, ряд 1 з 3: ще не закриваємо. Напускаємо цеглу всередину, щоб отвори звузились.'];continue}
    const q=nt===3?k-1:k;cap(R,q,hx0,hx1,hy0,hy1);
    R.todo=[`Перекриття, ряд ${k+1} з ${nt}: цегла ${q%2?'вздовж':'поперек'}${k?', шви перекриваємо':''}.`,ring?k?'Спереду кільце вже стоїть: два ряди ложком виходять з ним урівень.':'Спереду навколо отвору кладемо кільце на ребро, це перехід на комин. Під цеглу, що всередині кільця, поклади кутник.':'Лишаємо отвір під комин.'];
    if(shift&&!ring&&q===0){const y=cy<B/2?hy1+J:hy0-J-40;R.iron.push({n:'angle',x0:Math.max(5,hx0-90),x1:Math.min(L-5,hx1+90),y0:y,y1:y+40,z0:R.z-6,z1:R.z});R.todo.push('Комин збоку: під край отвору поклади кутник.')}}
  R.todo.push('Поклади рамку шибера, вона має добре лягти на цеглу.'+(ring&&shift?' На ній стоїть і бік комина, що над отвором.':''),'У шибері має бути отвір щонайменше 15×15 мм. Або зріж ріжок, щоб дірка була завжди.');
  const x0=cx-162.5,x1=cx+162.5,y0=cy-162.5,y1=cy+162.5,D={z0:R.z+BH,z1:R.z+BH+7};
  const dir4={front:[-1,0],back:[1,0],left:[0,-1],right:[0,1]}[o.damp]||[-1,0],[ux,uy]=dir4; // куди витягати
  R.iron.push({n:'damper',x0:cx-(ux<0?320:ux>0?110:90),x1:cx+(ux>0?320:ux<0?110:90),y0:cy-(uy<0?320:uy>0?110:90),y1:cy+(uy>0?320:uy<0?110:90),...D,hx:cx+60*ux,hy:cy+60*uy});
  if(thick)for(let k=0;k<nc;k++){ // димар за ДБН: стінка 12 см, 5 цеглин у ряду, отвір 14×27
    R=row(lastE+nt+1+k);R.kind='комин ложком, 12 см';const a=cx-190;
    if(k%2){for(const x of [0,260])for(const y of [0,260])put(R,a+x,y,BW,BL,BH);put(R,a+130,0,BW,BW,BH);put(R,a+130,390,BW,BW,BH)}
    else{put(R,a,0,BL,BW,BH);put(R,a+260,0,BW,BW,BH);put(R,a,390,BW,BW,BH);put(R,a+130,390,BL,BW,BH);put(R,a,130,BW,BL,BH);put(R,a+260,130,BW,BL,BH)}
    R.todo=['Димар за ДБН: стінка 12 см, 5 цеглин у ряду, отвір 14×27. Шви перекриваємо.',k===0?'Перевір, щоб рамка шибера сіла рівно.':'',k===nc-1?'Далі так само до верху.'+(o.glue?' '+GLUE:''):'']}
  else for(let k=0;k<nc;k++){R=row(lastE+nt+1+k);R.kind='комин на ребро';R.vid=644;R.todo=['Комин 33×33: чотири цілі цеглини на ребро, торець до боку сусідньої.',k?'Крутимо в інший бік, щоб перекрити шви.'+(brick?(k===nc-1?' Далі так само вгору. '+(o.glue?GLUE:'Потім його обовʼязково треба стягнути клеєм і сіткою.'):''):' Далі ставимо трубу сендвіч 150.'):'Перевір, щоб рамка шибера сіла рівно.',!k&&o.mat!=='red'?'Над шибером уже можна класти червону.':''];
    if(k%2){put(R,x1-BL,y0,BL,E,BW);put(R,x1-E,y1-BL,E,BL,BW);put(R,x0,y1-E,BL,E,BW);put(R,x0,y0,E,BL,BW)}
    else{put(R,x0,y0,BL,E,BW);put(R,x1-E,y0,E,BL,BW);put(R,x1-BL,y1-E,BL,E,BW);put(R,x0,y1-BL,E,BL,BW)}
    if(k&&!brick)R.iron.push({n:'pipe',x:cx,y:cy,z0:R.z+BW-20,z1:R.z+BW+520,d:150,out:210})}
  rows.forEach(q=>{if(q.cl)q.todo.push(o.clean&&o.clean!=='both'?`Постав дверці на чистку ${o.clean==='left'?'зліва':'справа'}. Навпроти в середній стінці лиши отвір, щоб дістати другий канал.`:'Постав дверці на чистку з обох боків, закріпи дротом.')});
  rows.forEach(q=>q.todo=q.todo.filter(Boolean));
  const lane=2*(CY0-E),areas=[...zones.map(z=>[lane*(z.b-z.a),'канал']),[(hx1-hx0)*(hy1-hy0),'отвір під комин'],[lane*2*(ED-J),lay?'лежачий канал':'перевал'],thick?[140*270,'димар 14×27']:[195*195,'комин 33×33']].map(([a,t])=>[Math.round(a/100),t]).sort((a,b)=>a[0]-b[0]);
  return {ring,nt,narrow:areas[0],skin:o.skin==='yes',lay,L,B,rows,zones,parts,open,last,lastE,first,cx,cy,H:zOf(lastE+nt+1),top:zOf(tot+1),brick,thick,nc,zOf,grateZ:4*FL+BH};
}
/* скільки цілих цеглин купити: різані куски розкладаємо по цілих */
function count(m){
  const res={fire:{full:0,cut:0,need:0},red:{full:0,cut:0,need:0}};
  for(const k of ['fire','red']){const bins=[],cuts=[];
    for(const R of m.rows)for(const b of R.b){if(b.fire!==(k==='fire'))continue;if(b.cut){res[k].cut++;cuts.push(b.len)}else res[k].full++}
    cuts.sort((a,b)=>b-a).forEach(l=>{const i=bins.findIndex(v=>v>=l+4);if(i<0)bins.push(BL-l);else bins[i]-=l+4});
    res[k].need=res[k].full+bins.length}
  // кільце: кінці заходять по 20 см у кожен бік; поперечина: по 5 см на гачки
  let wire=0;for(const R of m.rows)R.wire.forEach(([a,b,c,d],i)=>wire+=Math.hypot(c-a,d-b)+(i===0?400:i>3?100:0));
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
  for(let i=1;i<m.rows.length;i++){const A=m.rows[i-1],R=m.rows[i];if(R.kind.startsWith('комин')||R.r===10)continue;
    for(const [ax,at,name] of F){if(R.r<=10&&R.r>=3&&ax==='y'&&!at||R.r===11&&!(ax==='y'&&!at))continue; // проріз дверцят і торці перекриття, не шов
      const p=face(A,ax,at),n=face(R,ax,at),done=[];for(const e of n)if(p.some(v=>Math.abs(v-e)<20)&&!done.some(d=>Math.abs(d-e)<20)){done.push(e);out.push({r:R.r,name,ax,at,pos:e,z:R.z})}}}
  return out;
}
root.Grubka={build,count,weak,B,E,CY0,CY1};
})(typeof window==='undefined'?globalThis:window);
