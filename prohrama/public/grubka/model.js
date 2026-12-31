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
  const L=o.L,ne=o.edge,pairs=o.pairs,door=o.door,rows=[];
  // зони каналів по довжині: [початок, кінець, напрям]
  const n=pairs,free=L-(n+1)*E,w=n===3?[203,265,372]:[1,1,1,1,1],sum=w.reduce((a,b)=>a+b),dir=n===3?[1,-1,1]:[1,-1,-1,1,1];
  let p=E;const zones=w.map((k,i)=>{const z={a:p,b:p+free*k/sum,dir:dir[i]};p=z.b+E;return z});
  const parts=zones.slice(1).map((z,i)=>({a:zones[i].b,b:z.a,low:dir[i]===dir[i+1]||i===0,top:i!==0})); // low/top: де перегородку пропускаємо
  const up=n===3?2:3,open=zones[up].a,first=12,last=11+ne;
  const zOf=r=>r<=12?(r-1)*FL:r<=last+1?11*FL+(r-12)*ED:r<=last+3?11*FL+ne*ED+(r-last-1)*FL:13*FL+ne*ED+(r-last-3)*ED;
  const fire=r=>o.mat==='all'?true:r>=4&&r<=11;
  const row=r=>{const R={r,z:zOf(r),b:[],iron:[],wire:[],kind:'',todo:[],vid:null};rows.push(R);return R};
  const put=(R,x,y,dx,dy,dz,dzOff)=>R.b.push({x,y,z:R.z+(dzOff||0),dx,dy,dz,len:Math.max(dx,dy),cut:Math.max(dx,dy)<BL-1,fire:fire(R.r)});
  const alongX=(R,a,b,y,w,h,f)=>run(a,b,f).forEach(([s,l])=>put(R,s,y,l,w,h));
  const alongY=(R,a,b,x,w,h,f)=>run(a,b,f).forEach(([s,l])=>put(R,x,s,w,l,h));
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
  R=flat(4,true,grateEnd);R.todo=['Піднімаємо попільник.',o.mat==='all'?'':'Звідси починаємо вогнетривку.'];R.vid=180;
  R=flat(5,comb,grateEnd);R.todo=['Низ топки. Поклади рушту, навколо зазор 5–10 мм.'];R.vid=223;
  R.iron.push({n:'grate',x0:135,x1:grateEnd-5,y0:135,y1:375,z0:R.z+BH-22,z1:R.z+BH});
  for(let r=6;r<=9;r++){R=flat(r,!(door==='okremo'&&r===9),null);R.todo=[`Стінки топки, ряд ${r-5} з 4.`];R.vid=242;
    if(r===6&&!comb){R.iron.push({n:door==='sklo'?'glass':'fdoor',z0:R.z,z1:zOf(door==='sklo'?10:9)});R.todo.push('Постав топкові дверцята, закріпи дротом.')}
    if(r===9)R.todo.push('Зачисти топку, потім сюди не долізеш.')}
  /* перекриття топки: цегла на ребро, ребро до ребра */
  R=row(10);R.kind='перекриття на ребро';R.vid=299;
  R.todo=['Кутник над дверцятами, на нього передню стінку ложком.','Перекриваємо топку: цегла на ребро, ребро до ребра.','Ззаду лишаємо отвір, звідти дим піде в канали.'];
  R.iron.push({n:'angle',x0:5,x1:45,y0:60,y1:450,z0:R.z-6,z1:R.z},{n:'angle',x0:70,x1:110,y0:60,y1:450,z0:R.z-6,z1:R.z});
  alongY(R,0,B,0,BW,BH);
  const cover=x=>{put(R,x,0,E,BL,BW);put(R,x,260,E,BL,BW)};
  let x=130;const cEnd=open;const cnt=Math.floor((cEnd-x+5)/70),pitch=(cEnd-x-E)/(cnt-1);for(let i=0;i<cnt;i++)cover(x+i*pitch);
  const strips=n===3?[(open+zones[up].b)/2-E/2]:[parts[3].a]; // опора під перегородку над отвором
  strips.forEach(cover);
  let s=open+J;for(const q of [...strips,L]){const e=q===L?L:q-J;if(e-s>20)for(const y of [0,B-E])alongX(R,s,e,y,E,BW);s=q+E+J}
  alongY(R,E+J,B-E-J,L-E,E,BW);
  R=row(11);R.kind='ложком спереду';R.todo=['Другий ряд передньої стінки ложком.','Розчином вирівняй низ під канали.'];R.vid=299;
  alongY(R,0,B,0,BW,BH,BW);
  R.iron.push({n:'mortar',x0:BW+J,x1:open,y0:0,y1:B,z0:zOf(10)+BW,z1:zOf(12)-4});

  /* канали на ребро */
  for(let r=first;r<=last;r++){R=row(r);R.kind='на ребро';const odd=r%2===0,i=r-first,low=i<2,top=r>last-2; // odd: повздовжні стінки проходять наскрізь
    if(odd){alongX(R,0,L,0,E,BW);alongX(R,0,L,B-E,E,BW);alongY(R,E+J,B-E-J,0,E,BW,i%4?BL:100);alongY(R,E+J,B-E-J,L-E,E,BW,i%4?100:BL)}
    else{alongY(R,0,B,0,E,BW);alongY(R,0,B,L-E,E,BW);alongX(R,E+J,L-E-J,0,E,BW);alongX(R,E+J,L-E-J,B-E,E,BW)}
    const here=parts.filter(q=>!(q.low&&low)&&!(q.top&&top));
    if(odd){alongX(R,E+J,L-E-J,CY0,E,BW);for(const q of here){put(R,q.a,E+J,E,CY0-E-2*J,BW);put(R,q.a,CY1+J,E,B-E-CY1-2*J,BW)}}
    else{let a=E+J;for(const q of [...here,null]){const b=q?q.a-J:L-E-J;alongX(R,a,b,CY0,E,BW);if(q){alongY(R,E+J,B-E-J,q.a,E,BW);a=q.b+J}}}
    R.wire=[[E/2,E/2,L-E/2,E/2],[L-E/2,E/2,L-E/2,B-E/2],[L-E/2,B-E/2,E/2,B-E/2],[E/2,B-E/2,E/2,E/2],...here.filter((q,k)=>k%2===r%2||here.length===1).map(q=>[q.a+E/2,E/2,q.a+E/2,B-E/2])];
    R.todo=[];R.vid=348;
    if(i===0){R.todo.push('Далі цегла йде на ребро: починаються канали.');R.vid=307}
    if(low)R.todo.push('Між переднім і опускним каналом лишаємо прохід унизу.');
    if(!low&&!top)R.todo.push('Канали йдуть рівно вгору, перевʼязуй кожен ряд.');
    if(top){R.todo.push('Перевал: задню перегородку вже не кладемо, дим переходить уперед і вниз.');R.vid=544}
    R.todo.push('Поклади дріт 2 мм по колу і поперек.')}

  /* верх ложком, отвір під комин у передньому каналі */
  const hx0=BW,hx1=zones[0].b;
  R=row(last+1);R.kind='перекриття ложком';R.vid=598;R.todo=['Перший ряд перекриття, цегла поперек.','Спереду лишаємо отвір під комин.'];
  alongY(R,0,B,0,BW,BH);alongX(R,hx0+J,hx1,0,BW,BH);alongX(R,hx0+J,hx1,B-BW,BW,BH);headers(R,hx1+J,L,0,B);
  R=row(last+2);R.kind='перекриття ложком';R.vid=644;R.todo=['Другий ряд перекриття, цегла вздовж, шви перекриваємо.','Поклади рамку шибера, вона має добре лягти на цеглу.'];
  alongY(R,0,B,0,BW,BH,BW);alongX(R,hx0+J,hx1,0,BW,BH);alongX(R,hx0+J,hx1,B-BW,BW,BH);
  [0,130,260,390].forEach((y,k)=>alongX(R,hx1+J,L,y,BW,BH,k%2?BW:BL));
  R.iron.push({n:'damper',x0:-110,x1:310,y0:165,y1:345,z0:R.z+BH,z1:R.z+BH+7});
  const c={x0:30,x1:360,y0:85,y1:425};
  for(let k=0;k<2;k++){R=row(last+3+k);R.kind='комин на ребро';R.vid=644;R.todo=[k?'Верх комина. Далі ставимо трубу 150.':'Комин на ребро, стінки навколо отвору.'];
    if(k){alongX(R,c.x0,c.x1,c.y0,E,BW);alongX(R,c.x0,c.x1,c.y1-E,E,BW);alongY(R,c.y0+E+J,c.y1-E-J,c.x0,E,BW);alongY(R,c.y0+E+J,c.y1-E-J,c.x1-E,E,BW)}
    else{alongY(R,c.y0,c.y1,c.x0,E,BW);alongY(R,c.y0,c.y1,c.x1-E,E,BW);alongX(R,c.x0+E+J,c.x1-E-J,c.y0,E,BW);alongX(R,c.x0+E+J,c.x1-E-J,c.y1-E,E,BW)}
    if(k)R.iron.push({n:'pipe',x:(c.x0+c.x1)/2,y:B/2,z0:R.z+BW-20,z1:R.z+BW+520,d:150})}
  rows.forEach(q=>q.todo=q.todo.filter(Boolean));
  return {L,B,rows,zones,parts,open,last,first,H:zOf(last+3),top:zOf(last+3)+2*ED,zOf,chan:zones.map(z=>({dir:z.dir,l:Math.round(z.b-z.a),w:Math.round(CY0-E),cm2:Math.round(2*(z.b-z.a)*(CY0-E)/100)}))};
}
/* скільки цілих цеглин купити: різані куски розкладаємо по цілих */
function count(m){
  const res={fire:{full:0,cut:0,need:0},red:{full:0,cut:0,need:0}};
  for(const k of ['fire','red']){const bins=[],cuts=[];
    for(const R of m.rows)for(const b of R.b){if(b.fire!==(k==='fire'))continue;if(b.cut){res[k].cut++;cuts.push(b.len)}else res[k].full++}
    cuts.sort((a,b)=>b-a).forEach(l=>{const i=bins.findIndex(v=>v>=l+4);if(i<0)bins.push(BL-l);else bins[i]-=l+4});
    res[k].need=res[k].full+bins.length}
  let wire=0;for(const R of m.rows)for(const [a,b,c,d] of R.wire)wire+=Math.hypot(c-a,d-b)+100;
  res.wire=wire/1000;return res;
}
root.Grubka={build,count,B,E,CY0,CY1};
})(typeof window==='undefined'?globalThis:window);
