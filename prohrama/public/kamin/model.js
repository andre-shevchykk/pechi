/* Порядовка каміна: топка-вклад в обкладці з цегли в півцеглини, рядами ложком.
   x: від передньої стінки вглиб, y: зліва направо, z: висота, усе в мм. */
(root=>{
const BL=250,BW=120,BH=65,J=10,ROW=75,T=BW,GR=65;

/* відрізок a..b цілими цеглинами; перша довжиною first; різані не коротші за 6 см */
function run(a,b,first){
  const out=[];let p=a,n=first;
  while(b-p>0.5){let l=Math.min(n,b-p);const rest=b-p-l-J;
    if(rest>0&&rest<60)l-=70-rest;
    out.push([p,l]);p+=l+J;n=BL}
  return out;
}
const minus=(segs,c,d)=>segs.flatMap(([a,b])=>d<=a||c>=b?[[a,b]]:[[a,c],[d,b]].filter(([p,q])=>q-p>=55));

function build(o){
  const W=o.W,D=o.D,back=o.back==='brick',corner=o.kind!=='front';
  const N=Math.floor((o.H-10)/ROW),rb=o.base+1,nd=Math.ceil((o.fh+5)/ROW),after=rb+nd; // rb: перший ряд прорізу, after: перший ряд над ним
  const gt=Math.max(after+3,N-o.gtop),gb=Math.max(2,Math.min(o.base-2,3)); // ряди нижньої й верхньої решітки
  const face=Math.min(o.fw,W-(corner?T:2*T)),fy0=corner?W-face:(W-face)/2,fy1=fy0+face;
  const side=corner?Math.max(150,Math.min(Math.round(o.fd*.7),D-2*T)):0; // скло збоку
  const glen=Math.min(o.glen,W-2*T),gy0=corner?W-glen:(W-glen)/2,gy1=gy0+glen,gside=corner?Math.min(250,D-2*T):0;
  const rows=[],zOf=r=>(r-1)*ROW;
  let prev={};
  for(let r=1;r<=N;r++){
    const R={r,z:zOf(r),b:[],iron:[],todo:[],kind:'обкладка ложком',open:[]};rows.push(R);
    const red=o.mat==='red'||r<rb,odd=r%2===1,now={};
    const holes={f:[],r:[]};
    if(r>=rb&&r<after){holes.f.push([fy0,fy1]);if(corner)holes.r.push([0,side])}
    if(r===gb||r===gt){holes.f.push([gy0,gy1]);if(corner)holes.r.push([0,gside])}
    const walls=[['f','y',0,odd?[0,W]:[T+J,W-T-J]],['l','x',0,odd?[T+J,back?D-T-J:D]:[0,D]],['r','x',W-T,odd?[T+J,back?D-T-J:D]:[0,D]]];
    if(back)walls.push(['k','y',D-T,odd?[0,W]:[T+J,W-T-J]]);
    for(const [id,ax,at,span] of walls){
      let segs=[span];for(const [c,d] of holes[id]||[])segs=minus(segs,c,d);
      const bricks=[];
      for(const [a,b] of segs){
        let win=null;
        for(const f of [250,120,185,155,215,90,230]){const v=run(a,b,f);let cost=f===250?0:f===120?3:6;
          for(const [s,l] of v){if(l<BL-1)cost+=4;if(l<100)cost+=8;
            if(s>a+1)for(const e of prev[id]||[]){const d=Math.abs(e-(s-J/2));if(d<60)cost+=(60-d)*1.5}}
          if(!win||cost<win.cost)win={cost,v}}
        bricks.push(...win.v);
      }
      now[id]=bricks.flatMap(([s,l])=>[s-J/2,s+l+J/2]).filter(e=>e>20&&e<(ax==='y'?W:D)-20);
      for(const [s,l] of bricks)R.b.push({x:ax==='x'?s:at,y:ax==='x'?at:s,z:R.z,dx:ax==='x'?l:T,dy:ax==='x'?T:l,dz:BH,len:l,cut:l<BL-1,fire:!red,w:id});
    }
    prev=now;
    const angle=(y0,y1,sx)=>{R.iron.push({n:'angle',x0:0,x1:45,y0:Math.max(0,y0),y1:Math.min(W,y1),z0:R.z-6,z1:R.z});
      if(sx)R.iron.push({n:'angle',x0:0,x1:Math.min(D,sx),y0:W-45,y1:W,z0:R.z-6,z1:R.z})};
    if(r===1)R.todo.push('Спершу перевір основу: рівна, тверда, тримає вагу. Перший ряд по рівню, перевір діагоналі.',back?'':'Ззаду цегли немає: спочатку закрий стіну плитами вати з фольгою у 2 шари.');
    else if(r<rb)R.todo.push(`Основа під топку, ряд ${r} з ${o.base}.`);
    if(r===gb)R.todo.push('Лишаємо проріз під нижню решітку: сюди заходить холодне повітря.');
    if(r===gb+1)angle(gy0-100,gy1+100,gside&&gside+100),R.todo.push('Над прорізом решітки клади кутник, тоді цеглу.');
    if(r===rb){R.todo.push('Постав топку на раму й вистав по рівню. Обкладка на топку не спирається.','Лиши зазор біля рамки топки близько 5 мм або як у паспорті.','Підʼєднай трубу до топки одразу, поки є доступ.');R.iron.push({n:'stand',z0:R.z-40,z1:R.z})}
    if(r>=rb&&r<after)R.todo.push(`Боки топки, ряд ${r-rb+1} з ${nd}. Цеглу до металу не притискай.`);
    if(r===after){angle(fy0-100,fy1+100,side&&side+100);R.todo.push(corner?'Над топкою два кутники, зварені в кут. Кінці на 10 см на цеглі, на топку не тиснуть.':'Над топкою кутник, кінці на 10 см на цеглі, на топку не тиснуть.',o.mat==='red'?'':'Далі можна тією самою цеглою до стелі.')}
    if(r===gt)R.todo.push('Проріз під верхню решітку: звідси виходить тепле повітря.');
    if(r===gt+1){angle(gy0-100,gy1+100,gside&&gside+100);R.todo.push('Кутник над решіткою. На висоті цього ряду всередині постав перегородку з негорючої плити, навколо труби щільно.','Над перегородкою лишається камера, щоб не гріти стелю.')}
    if(r>after&&r<gt)R.todo.push('Кладемо далі, шви перевʼязуємо, кожні кілька рядів перевіряй рівень.');
    if(r>gt+1&&r<N)R.todo.push('Камера під стелею: лиши в бічній стінці маленький отвір для провітрювання.');
    if(r===N)R.todo.push('Останній ряд. Щілину до стелі закрий негорючим, трубу виведи через прохід з базальтовою ватою.');
    R.todo=R.todo.filter(Boolean);
  }
  const m={W,D,back,corner,N,rb,nd,after,gt,gb,fy0,fy1,face,side,gy0,gy1,glen,gside,rows,zOf,H:N*ROW-J,top:o.H,base:zOf(rb)};
  /* топка: корпус за передньою стінкою */
  const inW=W-2*T,inD=D-(back?2*T:T),bw=Math.min(o.fw-60,inW),bd=o.fd;
  const bx=corner?20:60,by=corner?Math.max(T,W-T-bw):(W-bw)/2;
  m.box={x:bx,y:corner?W-bw-20:by,dx:bd,dy:bw,z:m.base,dz:o.fh};
  m.gapSide=corner?m.box.y-T:(inW-o.fw+60)/2;m.gapBack=D-(back?T:0)-(bx+bd);m.inW=inW;m.inD=inD;
  /* труба: з центра топки до стелі */
  const p={x:bx+bd*.55,y:m.box.y+bw/2},sh={no:[0,0],back:[140,0],left:[0,-140],right:[0,140]}[o.off]||[0,0],d=o.dia;
  m.pipe={d,x0:p.x,y0:p.y,x1:Math.max(T+d/2,Math.min(D-(back?T:0)-d/2,p.x+sh[0])),y1:Math.max(T+d/2,Math.min(W-T-d/2,p.y+sh[1])),z0:m.base+o.fh,z1:zOf(gt+1),z2:o.H};
  /* прорізи решіток, см² */
  m.grille=(glen+gside)*GR/100;
  return m;
}
/* скільки цілих цеглин купити: різані куски розкладаємо по цілих */
function count(m){
  const res={fire:{full:0,cut:0,need:0},red:{full:0,cut:0,need:0}};
  for(const k of ['fire','red']){const bins=[],cuts=[];
    for(const R of m.rows)for(const b of R.b){if(b.fire!==(k==='fire'))continue;if(b.cut){res[k].cut++;cuts.push(b.len)}else res[k].full++}
    cuts.sort((a,b)=>b-a).forEach(l=>{const i=bins.findIndex(v=>v>=l+4);if(i<0)bins.push(BL-l);else bins[i]-=l+4});
    res[k].need=res[k].full+bins.length}
  res.angle=m.rows.reduce((s,R)=>s+R.iron.filter(i=>i.n==='angle').reduce((a,i)=>a+Math.max(i.x1-i.x0,i.y1-i.y0),0),0)/1000;
  let kg=0;for(const R of m.rows)for(const b of R.b)kg+=b.dx*b.dy*b.dz/1e9*((b.fire?1900:1800)+.17*1800);
  res.kg=Math.round(kg/50)*50;return res;
}
/* шов над швом на зовнішніх стінках */
function weak(m){
  const out=[],joints=(R,w)=>{const b=R.b.filter(b=>b.w===w),ax=w==='f'||w==='k'?'y':'x',d=ax==='y'?'dy':'dx';
    return b.flatMap(p=>b.filter(q=>Math.abs(q[ax]-p[ax]-p[d]-J)<1).map(()=>p[ax]+p[d]+J/2))};
  for(let i=1;i<m.rows.length;i++)for(const w of ['f','l','r','k']){const a=joints(m.rows[i-1],w);for(const e of joints(m.rows[i],w))if(a.some(v=>Math.abs(v-e)<25))out.push({r:i+1,w,pos:e,z:m.rows[i].z})}
  return out;
}
root.Kamin={build,count,weak,T,ROW};
})(typeof window==='undefined'?globalThis:window);
