/* Порядовка простого барбекю з плитою (відео SLzWSuq5HEY). Цегла 250×120×65, шов 10, ряд 75 мм.
   x: зліва направо, y: від переду назад, z: висота. Усе в мм. Плита малюється зліва, «справа» = дзеркало.
   Заміри з відео: 182 загальна, 130 барбекю, 52 плита, топка 67×67×55, під ≈95, верх широкої частини ≈174. */
(root=>{
const J=10,BL=250,BW=120,H=75,SW=510;
function run(a,b,first){const out=[];let p=a,n=first;
  while(b-p>5){let l=Math.min(n,b-p);const rest=b-p-l-J;if(rest>0&&rest<60)l-=70-rest;out.push([p,l]);p+=l+J;n=BL}
  return out}
const R4=(x0,y0,x1,y1)=>({x0,y0,x1,y1});
/* стіна: смугами не ширшими за цеглину; dir = куди лежить довгий бік; par зсуває шви */
function wall(out,r,dir,par,fire){
  const along=dir==='x',a=along?r.x0:r.y0,b=along?r.x1:r.y1,c=along?r.y0:r.x0,d=along?r.y1:r.x1,T=d-c;
  if(T<25||b-a<25)return;
  const n=Math.ceil((T+J)/(BW+J)-.02),w=(T-(n-1)*J)/n;
  for(let i=0;i<n;i++){const at=c+i*(w+J);
    for(const [s,l] of run(a,b,(par+i)%2?BW:BL)){
      const k={x:along?s:at,y:along?at:s,dx:along?l:w,dy:along?w:l,cut:l<BL-2||w<BW-2};
      k.len=l;k.fire=fire?fire(k):false;out.push(k)}}}
/* кільце навколо порожнини: кути по черзі то боковим, то передній і задній стінці */
function ring(out,o,h,par,fire,open,leaf){
  if(!h){const d=par?'x':'y';return wall(out,o,d,par,fire)}
  const side=(x0,x1,y0,y1)=>wall(out,R4(x0,y0,x1,y1),par&&!leaf&&x1-x0>=250?'x':'y',par,fire);
  /* передня стінка: якщо товстіша за півцеглини, кладемо тичком, щоб напуск не висів */
  const front=(x0,x1)=>wall(out,R4(x0,o.y0,x1,h.y0),leaf!==true&&h.y0-o.y0>BW+5?'y':'x',par,fire);
  if(par){if(!open)front(o.x0,o.x1);wall(out,R4(o.x0,h.y1,o.x1,o.y1),'x',par,fire);
    side(o.x0,h.x0,open?o.y0:h.y0+J,h.y1-J);side(h.x1,o.x1,open?o.y0:h.y0+J,h.y1-J)}
  else{side(o.x0,h.x0,o.y0,o.y1);side(h.x1,o.x1,o.y0,o.y1);
    if(!open)front(h.x0+J,h.x1-J);wall(out,R4(h.x0+J,h.y1,h.x1-J,o.y1),'x',par,fire)}
}
function build(o){
  const F=o.fw,FD=o.fd,PL=380,PR=250,W=PL+F+PR,D=FD+BW,stove=o.stove!=='none',X=stove?SW+J:0;
  const nicheTop=9,floorRow=13,open=o.fh,lint=floorRow+open+1,full=lint+2,neck=full+5,chRows=o.ch,tot=neck+chRows;
  const fbx0=X+PL,fbx1=fbx0+F,cx=(fbx0+fbx1)/2;
  const cw=270,cd=140,chx=o.chim==='left'?cx-130:o.chim==='right'?cx+130:cx;           // отвір димаря 14×27
  const chO=R4(chx-255,D-380,chx+255,D),chH=R4(chx-cw/2,D-BW-cd,chx+cw/2,D-BW);
  const sflue=R4(X+130,D-380,X+250,D-260);                                              // канал від плити в лівій стінці
  const rows=[];
  const inBox=(k,h)=>k.x<h.x1+15&&k.x+k.dx>h.x0-15&&k.y<h.y1+15&&k.y+k.dy>h.y0-15;
  for(let r=1;r<=tot;r++){
    const R={r,z:(r-1)*H,b:[],iron:[],todo:[],kind:''},par=r%2;rows.push(R);
    const b=R.b,lin=o.lining==='fire';
    /* плита */
    if(stove&&r<=12){
      const s=R4(0,0,SW,D),h=R4(BW,BW,SW-BW,D-BW);
      if(r<=6){wall(b,s,par?'x':'y',par);R.kind='основа'}
      else{const n=b.length;ring(b,s,h,par,null,false);
        const cutDoor=[];for(const k of b.splice(n)){ // проріз під дверцята спереду
          if(k.y<BW&&k.x<h.x1&&k.x+k.dx>h.x0){for(const [a,c] of [[k.x,Math.min(k.x+k.dx,h.x0)],[Math.max(k.x,h.x1),k.x+k.dx]])if(c-a>30)cutDoor.push({...k,x:a,dx:c-a,len:c-a,cut:true})}else cutDoor.push(k)}
        b.push(...cutDoor);
        if(r===7)R.iron.push({n:'door',x0:h.x0-10,x1:h.x1+10,z0:R.z,z1:R.z+5*H+20});
        if(r===9)R.iron.push({n:'grate',x0:h.x0,y0:h.y0+40,x1:h.x1,y1:h.y0+360,z:R.z+50});
        }
      if(r===12)R.iron.push({n:'plate',x0:25,y0:40,x1:SW-10,y1:D-70,z:12*H});
    }
    /* барбекю */
    const mo=R4(X,0,X+W,D),fb=R4(fbx0,0,fbx1,FD);
    if(r<=nicheTop){R.kind=o.niche?'основа, ніша під дрова':'основа';o.niche?ring(b,mo,fb,par,null,true):wall(b,mo,par?'x':'y',par)}
    else if(r<floorRow){R.kind=r===10?'перемичка над нішею':'суцільний ряд';wall(b,mo,par?'x':'y',par)}
    else if(r===floorRow){R.kind='під топки';ring(b,mo,fb,par,null,true);wall(b,R4(fbx0+J,0,fbx1-J,FD-J),'y',0,()=>lin)}
    else if(r<=lint){R.kind=r===lint?'перемичка над топкою':'топка';
      const h=R4(fbx0,0,fbx1,FD),fire=lin?k=>inBox(k,h)&&k.y>1&&k.x>mo.x0+1&&k.x+k.dx<mo.x1-1:null; // зовні видно лише червону
      ring(b,mo,h,par,fire,r<lint,lin);if(r===lint){for(const k of [...b])if(k.y<1&&k.x>fbx0-5&&k.x+k.dx<fbx1+5){b.splice(b.indexOf(k),1)}wall(b,R4(fbx0+J,0,fbx1-J,BW),'x',0)}}
    else{
      const t=Math.min(1,(r-lint)/(neck-lint)),m=(a,c)=>Math.round(a+(c-a)*t);
      const h=R4(m(fbx0,chH.x0),m(BW,chH.y0),m(fbx1,chH.x1),m(FD,chH.y1));
      let ou=mo;
      if(r>full&&r<=neck){const s=[[65,1155,130],[195,1115,260],[195,965,260],[195,965,260],[195,965,260]][r-full-1];
        const k=W/1290,dx=chx-cx;ou=R4(Math.max(X,Math.min(X+s[0]*k+dx/2,h.x0-BW,chO.x0)),Math.max(0,Math.min(s[2],h.y0-BW,chO.y0)),Math.min(X+W,Math.max(X+s[1]*k+dx/2,h.x1+BW,chO.x1)),D);R.kind='звуження (хайло)'}
      else if(r>neck){ou=chO;R.kind='димар'}
      else R.kind='збірник диму';
      ring(b,ou,r>neck?chH:h,par,lin&&r<=full?k=>inBox(k,h)&&k.y>1&&k.x>mo.x0+1&&k.x+k.dx<mo.x1-1:null,false);
    }
    /* канал диму від плити: в лівій стінці, з 11 ряду до збірника */
    if(stove&&r>=11&&r<=lint+1){const n=b.length,keep=[];
      for(const k of b){const ox=Math.min(k.x+k.dx,sflue.x1)-Math.max(k.x,sflue.x0),oy=Math.min(k.y+k.dy,sflue.y1)-Math.max(k.y,sflue.y0);
        if(ox<=2||oy<=2){keep.push(k);continue}
        if(k.dx>=k.dy){for(const [a,c] of [[k.x,sflue.x0],[sflue.x1,k.x+k.dx]])if(c-a>30)keep.push({...k,x:a,dx:c-a,len:c-a,cut:true})}
        else for(const [a,c] of [[k.y,sflue.y0],[sflue.y1,k.y+k.dy]])if(c-a>30)keep.push({...k,y:a,dy:c-a,len:c-a,cut:true})}
      R.b=keep;
      if(r<=12)R.b=R.b.filter(k=>!(k.x>=SW&&k.x+k.dx<=sflue.x0+5&&k.y+k.dy>sflue.y0&&k.y<sflue.y1)); // перехід із топки плити
    }
    for(const k of R.b){k.z=R.z;k.dz=65}
    /* залізо */
    if(r===10&&o.niche)R.iron.push({n:'angle',x0:fbx0-60,x1:fbx1+60,y0:5,y1:50,z:R.z-5});
    if(r===10&&o.niche)for(const y of [200,390,570])R.iron.push({n:'rod',x0:fbx0-60,x1:fbx1+60,y0:y,y1:y+10,z:R.z-10});
    if(r===lint)R.iron.push({n:'angle',x0:fbx0-60,x1:fbx1+60,y0:5,y1:50,z:R.z-5});
    if(r===15||r===17||r===19){if(r<lint)for(const x of [fbx0-20,fbx1-25])for(const y of [120,FD-140])R.iron.push({n:'rod',x0:x,x1:x+45,y0:y,y1:y+10,z:R.z})}
    if(r===full+2)R.iron.push({n:'damper',x0:chx-190,x1:chx+190,y0:180,y1:D-90,z:R.z+65});
  }
  /* підказки */
  const T=(r,...t)=>{if(rows[r-1])rows[r-1].todo.push(...t)};
  T(1,'Основа залита й рівна. Перший ряд: розміть кути, перевір діагоналі.',stove?'Плиту й барбекю мурують разом, шви перевʼязуй.':'');
  T(2,'Шви перекриваємо: кожна цеглина лежить на двох нижніх.');
  if(o.niche)T(10,'Над нішею: кутник спереду й прутки по всій глибині, тоді суцільний ряд.');
  T(11,stove?'Тут починається канал від плити в лівій стінці барбекю.':'');
  T(floorRow,'Під топки кладемо рівно, по рівню, з вогнетривкої.');
  if(stove){T(7,'Став дверцята плити, закріпи дротом.');T(9,'Рушта плити: зазор 5–10 мм навколо.');T(12,'Зверху чавунна плита на 2 конфорки, під раму тонкий шар розчину і шнур.')}
  T(15,'Заклади прутки Ø10 під решітку (три висоти: ряди 15, 17, 19).');
  T(lint,'Кутник над отвором топки, на нього передня стінка.');
  T(lint+1,'Звідси порожнину звужуємо потроху з кожним рядом (не більше 5 см).');
  T(full+2,'Рамка шибера. Ручку вивести вперед.');
  T(neck+1,'Димар 51×38, отвір 14×27. Шви перевʼязуй, перевіряй висок.');
  T(tot,'Накрий димар ковпаком. Біля даху відступ від дерева.');
  for(const R of rows){R.todo=R.todo.filter(Boolean);
    if(o.stove==='right'){const M=X+W;for(const k of R.b)k.x=M-k.x-k.dx;for(const i of R.iron)if(i.x0!==undefined){const a=i.x0;i.x0=M-i.x1;i.x1=M-a}}}
  return {rows,W:X+W,D,mw:W,H:tot*H,floorZ:floorRow*H,lint,full,neck,stove,niche:o.niche};
}
function count(m){
  const res={fire:{full:0,cut:0,need:0},red:{full:0,cut:0,need:0}};
  for(const k of ['fire','red']){const bins=[],cuts=[];
    for(const R of m.rows)for(const b of R.b){if(b.fire!==(k==='fire'))continue;if(b.cut){res[k].cut++;cuts.push(Math.min(b.len,BL))}else res[k].full++}
    cuts.sort((a,b)=>b-a).forEach(l=>{const i=bins.findIndex(v=>v>=l+4);if(i<0)bins.push(BL-l);else bins[i]-=l+4});
    res[k].need=res[k].full+bins.length}
  return res;
}
root.BBQ={build,count,H};
})(typeof window==='undefined'?globalThis:window);
