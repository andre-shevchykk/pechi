/* Порядовка печі з плитою і дровником (за фото роботи Анатолія).
   x: від передньої стінки до задньої, y: зліва направо, z: висота, усе в мм.
   Цегла 250×120×65, шов 10. Внутрішня будова складена за фото і ще не перевірена майстром. */
(root=>{
const BL=250,BW=120,BH=65,J=10,FL=75,ED=130;
const LP=640,DP=640,WL=380,WR=130; // плита: ширина і глибина; стінки біля камери зліва і справа

/* відрізок a..b цеглинами; перша довжиною first; шматки не коротші за 6 см */
function run(a,b,first){
  const out=[];let p=a,n=first||BL;
  while(b-p>0.5){let l=Math.min(n,b-p);const rest=b-p-l-J;
    if(rest>0&&rest<60)l-=70-rest;
    out.push([p,l]);p+=l+J;n=BL}
  return out;
}

function build(o){
  const D=o.D,CW=o.cw,W=LP+WL+CW+WR,plate=o.plate!=='none';
  const X0=plate?LP:0,c=X0+WL+CW/2;            // середина камери і дверцят
  const ch0=X0+WL,ch1=ch0+CW;                   // камера по ширині
  const cx0=130,cx1=D-260;                      // камера в глибину
  const rows=[];
  const row=(kind,z,h)=>{const R={r:rows.length+1,kind,z,h,b:[],iron:[],todo:[]};rows.push(R);return R};

  /* підбір першої цеглини, щоб шви не лягали над швами */
  const strip=(R,ax,a,b,at,w,h,fire,opt)=>{
    if(b-a<40)return;
    const q=ax==='x'?['x','dx','y','dy']:['y','dy','x','dx'],below=[];
    const P=rows[rows.length-2];
    if(P)for(const p of P.b)if(Math.abs(R.z-p.z-p.dz)<20&&Math.min(at+w,p[q[2]]+p[q[3]])-Math.max(at,p[q[2]])>20)below.push([p[q[0]],p[q[0]]+p[q[1]]]);
    let win=null;
    for(const f of [250,120,185,155,215,90,140,105,200,75]){
      const v=run(a,b,f);let cost=f===250?0:f===120?3:6;
      for(const [s,l] of v){if(l<BL-1)cost+=4;if(l<100)cost+=8;
        if(s>a+1){const j=s-J/2;for(const [p0,p1] of below)for(const e of [p0-J/2,p1+J/2])if(Math.abs(e-j)<50)cost+=(50-Math.abs(e-j))}}
      if(!win||cost<win.cost)win={cost,v}}
    for(const [s,l] of win.v){const p=ax==='x'?{x:s,dx:l,y:at,dy:w}:{y:s,dy:l,x:at,dx:w};
      R.b.push({...p,z:R.z,dz:h,len:l,cut:l<BL-1||(w<BW-1&&h<BW-1),fire:!!fire,...opt})}
  };
  /* прямокутник стінок: непарний ряд веде кути вздовж x, парний вздовж y */
  const ring=(R,x0,x1,y0,y1,t,h,fire)=>{
    if(R.r%2){strip(R,'x',x0,x1,y0,t,h,fire);strip(R,'x',x0,x1,y1-t,t,h,fire);strip(R,'y',y0+t+J,y1-t-J,x0,t,h,fire);strip(R,'y',y0+t+J,y1-t-J,x1-t,t,h,fire)}
    else{strip(R,'y',y0,y1,x0,t,h,fire);strip(R,'y',y0,y1,x1-t,t,h,fire);strip(R,'x',x0+t+J,x1-t-J,y0,t,h,fire);strip(R,'x',x0+t+J,x1-t-J,y1-t,t,h,fire)}
  };
  /* суцільний прямокутник: ряди вздовж або поперек по черзі */
  const solid=(R,x0,x1,y0,y1,fire,flip)=>{
    const ax=((R.r+(flip?1:0))%2)?'x':'y',a=ax==='x'?[y0,y1]:[x0,x1];
    for(let p=a[0];p<a[1]-40;p+=BW+J){let w=Math.min(BW,a[1]-p);const rest=a[1]-p-w-J;if(rest>0&&rest<50)w-=60-rest;
      strip(R,ax,ax==='x'?x0:y0,ax==='x'?x1:y1,p,w,BH,fire)}
  };

  const chanX=[260,510],chanY=[LP+130,LP+250];   // димовий канал плити в спільній стінці
  /* ---- ряди ложком 1–20 ---- */
  const N=20,iron=(R,i)=>R.iron.push(i);
  for(let r=1;r<=N;r++){
    const R=row('ложком',(r-1)*FL,BH),z=R.z,fireAll=o.mat==='all'&&r>3;

    /* плита зліва */
    if(plate&&r<=10){
      const fx0=120,fx1=DP-130,fy0=130,fy1=LP-10;
      if(r<=3)solid(R,0,DP,0,LP-J,false);
      else{
        const door=r>=4; // проріз дверцят спереду
        if(r%2){strip(R,'x',0,DP,0,BW,BH,fireAll)}
        else strip(R,'x',BW+J,DP-BW-J,0,BW,BH,fireAll);
        const mid=(LP)/2,d0=mid-170,d1=mid+170;
        if(door){strip(R,'y',r%2?130:0,d0,0,BW,BH,fireAll);strip(R,'y',d1,LP-J,0,BW,BH,fireAll)}
        strip(R,'y',r%2?BW+J:0,LP-J,DP-BW,BW,BH,fireAll);
        if(r>=6){strip(R,'x',BW+J,DP-BW-J,BW+J,BH,BH,true);strip(R,'x',BW+J,DP-BW-J,LP-J-BH,BH,BH,true)} // футерівка топки
        if(r<=5){strip(R,'x',BW+J,DP-BW-J,BW+J,BW,BH);strip(R,'x',BW+J,DP-BW-J,LP-BW-J,BW,BH)}
      }
    }
    if(plate&&r===11){strip(R,'y',0,LP-J,DP-BW,BW,BH,fireAll);strip(R,'y',0,LP-J,420,90,BH,fireAll);
      R.todo.push('Зліва лягає чавунна плита 71×41 на рамку. Позаду неї закрий цеглою до стінки.')}

    /* піч: ліва спільна стінка, права стінка, задня, передня */
    const L=X0,Rr=W,fireIn=r>=12;
    if(r<=2&&!o.niche){solid(R,0,D,L,Rr,false)}
    else if(r<=8){ // дровник
      if(o.niche){
        const ny0=ch0,ny1=ch1,back=D-130;
        threeStrips(R,L,ny0,back,D,false);
        if(r%2){strip(R,'x',0,D,ny1+J,BW,BH);strip(R,'y',ny0,ny1,D-BW,BW,BH)}
        else{strip(R,'x',0,back-J,ny1+J,BW,BH);strip(R,'y',ny0,Rr,D-BW,BW,BH)}
      }else solid(R,0,D,L,Rr,false);
    }
    else if(r<=11){ // перекриття дровника і під
      const top=r===11;
      solid(R,0,D,L,Rr,top||fireAll);
      if(r===9&&o.niche){for(let x=20;x<D-130;x+=250)iron(R,{n:'angle',x0:x,x1:x+40,y0:ch0-60,y1:ch1+60,z0:z-6,z1:z});
        R.todo.push('Над дровником спочатку поклади кутники, на них цеглу. Кутник заходить на стінки щонайменше на 6 см.')}
      if(top)R.todo.push('Це під печі: вогнетривка, рівно по рівню, без сходинок. Перевір рівнем у всі боки.');
    }
    else if(r<=18){ // камера і засипка навколо склепіння
      const door=r<=16,f=fireAll;
      // зовнішній шар
      if(r%2){strip(R,'x',0,D,L,BW,BH,f);strip(R,'x',0,D,Rr-BW,BW,BH,f);strip(R,'y',L+BW+J,Rr-BW-J,D-BW,BW,BH,f)}
      else{strip(R,'x',BW+J,D-BW-J,L,BW,BH,f);strip(R,'x',BW+J,D-BW-J,Rr-BW,BW,BH,f);strip(R,'y',L,Rr,D-BW,BW,BH,f)}
      const a=ch0-J,b=ch1+J; // передня стінка в півцеглини
      if(door){strip(R,'y',L+(r%2?BW+J:0),c-245,0,BW,BH,f);strip(R,'y',c+245,Rr-(r%2?BW+J:0),0,BW,BH,f)}
      else strip(R,'y',L+(r%2?BW+J:0),Rr-(r%2?BW+J:0),0,BW,BH,f);
      // середня стінка спільного боку (між зовнішнім шаром і футерівкою), з каналом плити
      const my=L+BW+J;
      if(plate){strip(R,'x',r%2?BW+J:130,chanX[0]-J,my,BW,BH,f);strip(R,'x',chanX[1]+J,D-BW-J,my,BW,BH,f)}
      else strip(R,'x',r%2?BW+J:130,D-BW-J,my,BW,BH,f);
      if(r<=14){ // стінки камери зсередини, вогнетривка
        if(r%2){strip(R,'x',cx0,cx1+130,ch0-BW,BW,BH,true);strip(R,'y',ch0,ch1,cx1+J,BW,BH,true)}
        else{strip(R,'x',cx0,cx1,ch0-BW,BW,BH,true);strip(R,'y',ch0-BW,ch1,cx1+J,BW,BH,true)}
      }
      if(r===12){iron(R,{n:'odoor',x0:-25,x1:0,y0:c-245,y1:c+245,z0:z,z1:z+400});
        R.todo.push('Постав арочні дверцята камери, вирівняй і закріпи дротом у шви.','Усередині стінки камери з вогнетривкої.')}
      if(r===17){iron(R,{n:'angle',x0:10,x1:50,y0:c-300,y1:c+300,z0:z-6,z1:z});iron(R,{n:'angle',x0:70,x1:110,y0:c-300,y1:c+300,z0:z-6,z1:z});
        R.todo.push('Над дверцятами поклади два кутники по 60 см, на них передню стінку.')}
      if(r>14)R.todo.push('Навколо склепіння веди стінки і потроху підсипай пісок, щоб склепіння не зсунуло.');
    }
    else{ // верх: два суцільні ряди з отворами
      const holes=[{x0:70,x1:315,y0:c-125,y1:c+125}];if(plate)holes.push({x0:chanX[0],x1:chanX[1],y0:chanY[0],y1:chanY[1]});
      solidHoles(R,L,holes,fireAll);
      if(r===19)R.todo.push('Перекриваємо камеру зверху. Лишаємо отвір над хайлом'+(plate?' і отвір каналу плити.':'.'));
      if(r===20){R.todo.push('Другий ряд перекриття, шви перекриваємо.','Постав рамку засувки печі'+(plate?' і засувки плити.':'.'));
        iron(R,{n:'damper',x0:20,x1:360,y0:c-150,y1:c+150,z0:z+BH,z1:z+BH+8});
        if(plate)iron(R,{n:'damper',x0:chanX[0]-30,x1:chanX[1]+30,y0:chanY[0]-30,y1:chanY[1]+30,z0:z+BH,z1:z+BH+8})}
    }

    if(plate){
      if(r===1)R.todo.push('Перший ряд суцільний під плитою. Перевір діагоналі й рівень.');
      if(r===4){iron(R,{n:'pdoor',x0:-25,x1:0,y0:LP/2-170,y1:LP/2+170,z0:z,z1:z+525});R.todo.push('Постав високі дверцята плити (піддувало й топка в одній рамі), закріпи дротом.')}
      if(r===5){iron(R,{n:'grate',x0:150,x1:450,y0:200,y1:440,z0:z+BH-22,z1:z+BH});R.todo.push('Поклади рушту із зазором 5–10 мм по боках.')}
      if(r===6)R.todo.push('Топка плити: зсередини футерівка з вогнетривкої, цегла розрізана вздовж (6,5 см).');
      if(r===10){iron(R,{n:'plate',x0:0,x1:410,y0:0,y1:710,z0:z+BH,z1:z+BH+35});R.todo.push('Топку плити вичисти зараз, потім сюди не дістанеш.','Ззаду справа лиши вихід диму в канал спільної стінки.')}
    }
    if(r<=8&&o.niche&&r===1)R.todo.push('Праворуч починаємо дровник: три стінки, спереду відкрито.');
    if(!R.todo.length)R.todo.push(r<=8?'Веди стінки, перевіряй рівень і кути.':'Веди ряд, перевʼязуй шви з нижнім.');
  }

  function threeStrips(R,L,ny0,back,D,fire){ // ліва товста стінка біля дровника: три півцеглини
    for(let i=0;i<3;i++){const y=L+i*(BW+J);
      if(i===1&&R.r%2===0){strip(R,'x',120+J,D,y,BW,BH,fire);strip(R,'x',0,120,y,BW,BH,fire)}
      else strip(R,'x',0,D,y,BW,BH,fire)}
  }
  function solidHoles(R,L,holes,fire){
    const ax=R.r%2?'x':'y',s0=ax==='x'?L:0,s1=ax==='x'?W:D,a0=ax==='x'?0:L,a1=ax==='x'?D:W;
    const q=ax==='x'?['x0','x1','y0','y1']:['y0','y1','x0','x1'];
    let p=s0;while(s1-p>40){let w=Math.min(BW,s1-p);const rest=s1-p-w-J;if(rest>0&&rest<50)w-=60-rest;
      const cuts=holes.filter(h=>p<h[q[3]]&&p+w>h[q[2]]).sort((m,n)=>m[q[0]]-n[q[0]]);
      let a=a0;for(const h of cuts){strip(R,ax,a,h[q[0]]-J,p,w,BH,fire);a=h[q[1]]+J}
      strip(R,ax,a,a1,p,w,BH,fire);p+=w+J}
  }

  /* ---- склепіння камери: цегла на ребро по дузі, кільця вздовж камери ---- */
  const spring=(14)*FL,rise=Math.round(CW*.27),Rad=(CW*CW/4+rise*rise)/(2*rise),phi=Math.asin(CW/2/Rad);
  let n=Math.round(2*phi*Rad/72);if(n%2===0)n++;
  const vault=[],hail={x0:70,x1:315,half:125};
  for(let i=0;i<n;i++){const a=-phi+2*phi*(i+.5)/n,rm=Rad+BW/2,yc=c+rm*Math.sin(a),zc=spring+rise-Rad+rm*Math.cos(a);
    const start=Math.abs(yc-c)<hail.half?hail.x1+J:cx0;
    for(const [s,l] of run(start,cx1+60,i%2?120:250))vault.push({x:s,dx:l,y:yc-BH/2,dy:BH,z:zc-BW/2,dz:BW,rot:-a,len:l,cut:l<BL-1,fire:true,arch:true})}
  const V={kind:'склепіння на ребро',z:spring,h:rise+BW,b:vault,iron:[{n:'form',y0:ch0,y1:ch1,x0:cx0,x1:cx1,z0:spring,rise,Rad,phi,c}],todo:[
    `Зроби кружало: ширина ${CW/10} см, підйом ${Math.round(rise/10)} см. Постав його в камері на клинки.`,
    `Клади з обох боків до середини, ${n} цеглин у кільці на ребро. Середня (замкова) сідає туго.`,
    'Крайні цеглини підтеши під кут, щоб сіли на стінку всією площиною.',
    'Спереду посередині лиши хайло (вихід диму) приблизно 25×25 см.',
    'Коли розчин схопиться, клинки вибий і кружало витягни.']};
  rows.splice(14,0,V); // після 14-го ряду
  rows.forEach((R,i)=>R.r=i+1);

  /* ---- комин на ребро ---- */
  let z=N*FL;
  for(let k=0;k<3;k++){const R=row('комин на ребро, перехід',z,ED-J),y0=plate?LP+60:c-390,y1=c+195,x1=510;
    const t=BH,h=ED-J;
    if(k%2){strip(R,'y',y0,y1,0,t,h);strip(R,'y',y0,y1,x1-t,t,h);strip(R,'x',t+J,x1-t-J,y0,t,h);strip(R,'x',t+J,x1-t-J,y1-t,t,h)}
    else{strip(R,'x',0,x1,y0,t,h);strip(R,'x',0,x1,y1-t,t,h);strip(R,'y',y0+t+J,y1-t-J,0,t,h);strip(R,'y',y0+t+J,y1-t-J,x1-t,t,h)}
    if(plate){if(k===0)R.todo=['Над отвором каналу плити і хайлом веди спільну коробку на ребро: тут дим плити переходить вбік у головний димар.','Поклади дріт 2 мм по колу.'];
      else if(k===1)R.todo=['Коробка переходу, другий ряд. Шви перекриваємо.','Постав дверцята на чистку збоку.'];
      else R.todo=['Третій ряд. Далі накриємо коробку, лишиться тільки димар.']}
    else R.todo=[`Перехід на димар, ряд ${k+1} з 3.`,'Поклади дріт 2 мм по колу.'];
    z+=ED}
  { // накриваємо коробку переходу, лишаємо отвір димаря
    const R=row('перекриття переходу',z,BH),y0=plate?LP+60:c-390,y1=c+255,h={y0:c-190,y1:c+190};
    for(const x of [0,75,205])strip(R,'y',h.y1+J,y1,x,x?BW:BH,BH);
    for(const y of [y0+40,y0+200])if(y<h.y0-40)R.iron.push({n:'angle',x0:20,x1:490,y0:y,y1:y+40,z0:z-6,z1:z});
    R.iron.push({n:'angle',x0:150,x1:190,y0:y0,y1:h.y0,z0:z-6,z1:z});
    strip(R,'y',y0,y1,0,BH,BH);                          // перед отвором
    strip(R,'y',y0,h.y0-J,75,BW,BH);strip(R,'y',y0,h.y0-J,205,BW,BH);
    strip(R,'y',y0,y1,335,BW,BH);                        // за отвором
    R.todo=['Поклади кутники і накрий коробку переходу цеглою плазом.','Отвір лиши тільки під димар.'];
    z+=FL}
  const nc=Math.max(2,Math.round((o.ceil-z)/ED));
  for(let k=0;k<nc;k++){const R=row('комин на ребро',z,ED-J),t=BH,h=ED-J,y0=c-255,y1=c+255,x1=380;
    if(k%2){strip(R,'y',y0,y1,0,t,h);strip(R,'y',y0,y1,x1-t,t,h);strip(R,'x',t+J,x1-t-J,y0,t,h);strip(R,'x',t+J,x1-t-J,y1-t,t,h)}
    else{strip(R,'x',0,x1,y0,t,h);strip(R,'x',0,x1,y1-t,t,h);strip(R,'y',y0+t+J,y1-t-J,0,t,h);strip(R,'y',y0+t+J,y1-t-J,x1-t,t,h)}
    R.todo=[`Димар, ряд ${k+1} з ${nc}. Перевіряй схилом.`,'Поклади дріт 2 мм по колу.'];
    if(k===nc-1)R.todo.push('Далі димар іде через стелю: там потрібна обробка від дерева. Потім стягни клеєм і сіткою.');
    z+=ED}

  return {W,D,rows,H:z,top:N*FL,c,ch0,ch1,cx0,cx1,X0,plate,rise,n,vaultH:rise+14*FL-11*FL,mirror:o.plate==='right',niche:o.niche};
}

/* скільки цілих цеглин купити: різані куски розкладаємо по цілих */
function count(m){
  const res={fire:{full:0,cut:0,need:0},red:{full:0,cut:0,need:0}};
  for(const k of ['fire','red']){const bins=[],cuts=[];
    for(const R of m.rows)for(const b of R.b){if(b.fire!==(k==='fire'))continue;if(b.cut){res[k].cut++;cuts.push(b.len)}else res[k].full++}
    cuts.sort((a,b)=>b-a).forEach(l=>{const i=bins.findIndex(v=>v>=l+4);if(i<0)bins.push(BL-l);else bins[i]-=l+4});
    res[k].need=res[k].full+bins.length}
  let kg=60;for(const R of m.rows)for(const b of R.b)kg+=b.dx*b.dy*b.dz/1e9*((b.fire?1900:1800)+.17*1800);
  res.kg=Math.round(kg/50)*50;return res;
}
root.Pich={build,count,LP,DP};
})(typeof window==='undefined'?globalThis:window);
