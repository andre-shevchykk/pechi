/* Порядовка барбекю з плитою, як її поклав Анатолій (відео SLzWSuq5HEY), ряд за рядом.
   Цегла 250×120×65, ряд 77 мм. Усе стоїть на сітці 13 см (півцеглини зі швом): ціла = 2 клітинки, половинка = 1.
   x: зліва направо, y: від переду назад, z: вгору, мм. Плита тут зліва, «справа» = дзеркало.
   Звірено з кадрами: 14 клітинок (182 см) ширина, 7 (90 см) глибина, ніша 9 рядів, топка 7 рядів, верх рядом 49. */
(root=>{
const J=10,BL=250,BW=120,BH=65,H=77,U=130;
function build(o){
  const st=o.stove!=='none',n=o.n,d=o.d,nr=o.niche,S=st?4:0,O=S+(st?3:2),A=O+n,B1=A+1,W=B1+1,bi=d,bo=d+1,D=d+2;
  const Wm=W*U-J,Dm=D*U-J,fl0=nr+3,op0=nr+4,op1=op0+o.oh-1,k0=op1,tot=k0+8+o.ch,fire=o.lin==='fire',rows=[],hist={};
  // парність: ряд-перемичка над нішею завжди «парний»
  const even=r=>(r-nr)%2!==0;
  /* куди йде дим: комин 51×38, отвір 27×14 */
  const l0=O*U-J,r0=A*U,mid=(l0+r0)/2+(n%2?5:10),cx=Math.max(l0+140,Math.min(r0-135,mid+(o.cs||0))),fl=cx-135,fr=cx+135;
  for(let r=1;r<=tot;r++){
    const R={r,z:(r-1)*H,b:[],iron:[],wire:[],todo:[],kind:'',vid:null},e=even(r);rows.push(R);
    const put=(x,y,dx,dy,f)=>{const len=Math.max(dx,dy),w=Math.min(dx,dy);R.b.push({x,y,z:R.z,dx,dy,dz:BH,len,cut:len<BL-12||w<BW-1,half:Math.abs(len-BW)<2&&Math.abs(w-BW)<2,thin:w<BW-1,fire:!!(f&&f.fire),fill:!!(f&&f.fill)})};
    // ряд цілими від клітинки a до b включно; half: почати з половинки
    // якщо довжина непарна, половинку ставимо там, де шов не стане третім підряд
    const seq=(key,a,b,half)=>{const mk=h=>{const w=[];let p=a;while(p<=b){const v=p===h||p===b?1:2;w.push([p,v]);p+=v}return w};
      const P=hist[key]||{},E=P.e||{},p1=P[r-1]||[],p2=P[r-2]||[],bad=w=>w.slice(1).reduce((t,[p])=>t+(p1.includes(p)?p2.includes(p)?10:E[p]?1.5:1:0),0);
      let best=mk(half?a:-1);if(!half&&(b-a)%2===0&&bad(best))for(let h=b-2;h>=a;h-=2){const w=mk(h);if(bad(w)<bad(best))best=w}
      const Hk=hist[key]=hist[key]||{};(Hk.e=Hk.e||{})[b+1]=1;Hk.e[a]=1;Hk[r]=(P[r]||[]).concat(best.map(q=>q[0]),b+1);return best};
    const X=(y,a,b,half,f)=>{for(const [i,w] of seq('x'+y,a,b,half))put(i*U,y*U,w*U-J,BW,f)};
    const Y=(x,a,b,half,f)=>{for(const [i,w] of seq('y'+x,a,b,half))put(x*U,i*U,BW,w*U-J,f)};
    const LN={fire},inner=f=>fire?f:null;
    const base=r<=nr+2,low=r<=nr+2&&st,X0=low?0:S; // X0: ліва клітинка ряду
    const kd=r-k0;
    if(kd<=3){
      /* зовнішнє коло: кути по черзі */
      if(e){Y(X0,0,bo-1);X(bo,X0,W-1);Y(B1,0,bo-1)}
      else{Y(X0,1,bo);Y(B1,1,bo);X(bo,X0+1,W-2)}
    }
    const pil=st||low; // ліва стінка 38 см, інакше 25
    const niche=r<=nr,slab=r===nr+1||r===nr+2,floor=r===fl0,box=r>=op0&&r<=op1;
    const doorR=low&&r>=nr+2-5; // 6 рядів під дверцята плити
    const front=(a,b)=>{ // передній ряд, у ньому проріз дверцят плити: клітинки 1 і 2
      if(!doorR)return X(0,a,b);
      if(a===0)X(0,0,0);if(e)X(0,3,b);else{X(0,3,3);X(0,4,b)}};
    if(niche||floor||box){
      const L=O-1;
      if(e){
        if(pil){front(X0+1,L);Y(L,1,bi-1,false,box?LN:null);X(bi,L,A-1,false,box?LN:null)}
        else{Y(L,0,bo-1,false,box?LN:null);X(bi,O,A-1,false,box?LN:null)}
        Y(A,0,bo-1,false,box?LN:null)}
      else{
        if(pil){front(X0,L-1);Y(L,0,bi,false,box?LN:null)}
        else{X(0,S,L);Y(L,1,bi-1,false,box?LN:null);X(bi,L,A,false,box?LN:null)}
        X(0,A,B1);Y(A,1,bi-1,false,box?LN:null);if(pil)X(bi,O,A,false,box?LN:null)}
      if(floor)for(let y=0;y<bi;y+=1)X(y,O,A-1,y%2===0,{fire:true});
    }
    if(slab){
      const L=O-1;
      if(e){front(X0+1,B1-1);for(let i=pil?L:S+1;i<=A;i++)Y(i,1,bi-1);X(bi,pil?L:S+1,A)}
      else{if(pil)front(X0,L-1);else X(0,S,S+1);for(let i=pil?L:O;i<=A-1;i++)Y(i,0,bi);X(0,A,B1);Y(A,1,bi);if(!pil)Y(S+1,1,bi)}
    }
    /* плита: всередині до 5-го ряду закладено, далі попільник, рушта, топка і прохід диму */
    if(low){
      const F={fill:true},top=nr+2,t=r-(top-6); // t=1..6: ряди з дверцятами
      if(t<=0)for(let y=1;y<bo;y++)X(y,1,O-2,y%2===(e?0:1),F);
      else{
        const pass=t>=4&&t<=5; // прохід з топки в канал
        const SF=t>=3?LN:null;if(pass){Y(4,1,2,false,SF);if(d>=5)for(let y=5;y<=bi;y++)X(y,4,4,false,SF);if(d===4)X(4,4,4,false,SF)}else Y(4,1,bi,!e,SF);
        const back=t<=2?3:t===3?4:t===4?5:99; // сходинка ззаду
        for(let y=back;y<bo;y++)X(y,1,3,y%2===(e?0:1),F);
        if(t<=2)Y(3,1,2,false,F);
        if(t<=3)for(let y=1;y<=bi;y++)X(y,5,5,false,F);
      }
    }
    /* над топкою: перемичка й напуск до комина */
    if(kd>=1&&kd<=8){
      /* усередину за ряд не більше половини цеглини: половина лежить, половина висить */
      const F0=kd>1&&rows[r-2].cav?rows[r-2].cav:{l:l0,r:r0},mL=S*U,mR=Wm,faces=(dist,late)=>{const N=Math.max(1,Math.ceil(dist/130)),at=late?[[5],[4,5],[4,5,6],[4,5,6,7]][Math.min(N,4)-1]:[[5],[1,5],[1,3,5],[1,2,3,5],[1,2,3,4,5]][Math.min(N,5)-1],done=at.filter(v=>v<=kd).length;return done===at.length?dist:done*130};
      const l=l0+faces(fl-l0,st),rk=r0-faces(r0-fr,false);
      const BK={4:[390,390,390,390,390,390,260,260],5:[520,520,390,390,390,390,260,260],6:[650,650,520,390,390,390,260,260]}[d],bk=BK[kd-1],moved=bk<(kd>1?BK[kd-2]:bi*U);
      const oL=kd<=3?mL:st?(kd===4?mL+10:Math.max(mL+10,Math.min(fl-380,kd===5?l-BL:1e4))):kd<=5?mL+120:fl-120,oR=kd<=3?mR:kd<=5?mR-120:fr+120,oB=kd<=3?bo*U-J:kd===4?640:kd<=7?510:380;
      const span=(a,b,half)=>{const q=[];let p=a;if(half&&b-a>BW+40){q.push([p,BW]);p+=U}while(b-p>=45){q.push([p,Math.min(BL,b-p)]);p+=260}
        const z=q.length;if(z>1&&q[z-1][1]<BW-1&&q[z-2][1]===BL){const w=q[z-1][1];q[z-2][1]=w;q[z-1]=[q[z-2][0]+w+J,BL]}return q};
      const cols=(a,b)=>{const q=[];for(let p=a;b-p>=45;p+=U)q.push([p,Math.min(BW,b-p)]);return q};
      const parts=(T,mv)=>{const q=[];while(T>390){q.push(BL);T-=260}if(T>=370)q.push(BL,T-260);else if(T>BL)mv>.55*(T-U)&&T>=305?q.push(BL,T-260):q.push(T-U,BW);else if(T>=45)q.push(T);return q}; // від топки назовні
      // бік від топки (a) назовні (b); dir −1 ліворуч, 1 праворуч
      const side=(f,out,dir,y0,y1)=>{const pf=dir<0?F0.l:F0.r,mv=Math.abs(f-pf);const T=Math.abs(out-f);if(T<45||y1-y0<45)return;
        if(T<=BW+1)for(const [y,w] of span(y0,y1,e))put(dir<0?out:f,y,T,w);
        else for(const [y,w] of cols(y0,y1)){let p=f;for(const t of parts(T,mv)){put(dir<0?p-t:p,y,t,w);p+=dir*(t+J)}}};
      const back=(a,b)=>{let y=bk,left=oB-bk,hd=moved;while(left>=100){
        if(hd&&left>=240){for(const [x,w] of cols(a,b))put(x,y,w,BL);y+=260;left-=260}
        else{for(const [x,w] of span(a,b,e!==(y>bk)))put(x,y,w,BW);y+=U;left-=U}hd=false}};
      if(kd<=3){
        if(e)X(0,S+1,B1-1);else X(0,S,W-1);
        const in0=S*U+U,in1=B1*U-J;
        if(st&&kd<=2){ // канал від плити ще окремо, у стінці вікно в топку
          const w=d>=5?3:1;for(let i=1;i<=bi;i+=2)if(i!==w)put((O-1)*U,i*U,BW,i===bi?BW:BL)}
        else side(l,in0,-1,U,st?oB:bk-J);
        side(rk,in1,1,U,bk-J);back(st?l0+J:in0,in1);
      }else if(kd===7){ // боки наскрізь, перед і зад між ними
        for(const x of [oL,oR-BW])for(const [y,w] of span(0,oB,false))put(x,y,BW,w);
        for(const [x,w] of span(oL+U,oR-U,false))put(x,0,w,BW);
        side(l,oL+U,-1,U,bk-J);back(oL+U,oR-U);
      }else{
        for(const [x,w] of span(oL,oR,kd===5))put(x,0,w,BW);
        side(l,oL,-1,U,bk-J);side(rk,oR,1,U,bk-J);back(oL,oR);
      }
      R.cav={l:Math.round(l),r:Math.round(rk),b:bk};
    }
    if(kd>8){ // комин: 5 цеглин у ряду
      const a=fl-120,w=(kd-8)%2;
      if(w){put(a,0,BW,BL);put(a+U,0,BL,BW);put(a+390,0,BW,BL);put(a,260,BL,BW);put(a+260,260,BL,BW)}
      else{put(a,0,BL,BW);put(a+260,0,BL,BW);put(a,U,BW,BL);put(a+390,U,BW,BL);put(a+U,260,BL,BW)}
    }
    /* залізо */
    const ang=(x0,x1,y0,y1)=>R.iron.push({n:'angle',x0,x1,y0,y1,z0:R.z-6,z1:R.z});
    if(r===nr+1)for(const y of [125,385,645,bi*U-5].filter((v,i,a)=>v<=bi*U-5&&a.indexOf(v)===i))ang(l0-90,r0+90,y-20,y+20);
    if(r===k0+1){ang(l0-90,r0+90,10,50);ang(l0-90,r0+90,75,115)}
    if(st&&kd===3){const y=(d>=5?3:1)*U;ang((O-1)*U+40,(O-1)*U+80,y-70,y+320)}
    if(low){const t=r-(nr+2-6);
      if(t===1)R.iron.push({n:'door2',x0:U,x1:3*U-J,z0:R.z,z1:R.z+6*H-16});
      if(t===3)R.iron.push({n:'grate',x0:U+5,x1:3*U-5,y0:U+20,y1:3*U-5,z0:R.z-14,z1:R.z+4});
      if(t===6){ang(4*U+40,4*U+80,3*U-70,5*U+60);R.iron.push({n:'plate',x0:-12,x1:S*U-12,y0:-25,y1:Dm,z0:R.z+BH+2,z1:R.z+BH+34})}}
    if(r>=op0+1&&r<=op1&&(r-op0)%2===1&&r<op0+6)for(const x of [l0-60,r0-30])for(const y of [150,bi*U-130])R.iron.push({n:'rod',x0:x,x1:x+90,y0:y,y1:y+10,z0:R.z-10,z1:R.z});
    const tie=(a,b,c,d)=>R.wire.push([a,b,c,d]);
    if(box&&(r-op0)%2===1||kd===2||kd===4){const xl=kd===4?fl-320:(O-1-(pil?0:1))*U+60-(pil&&st?260:0),xr=kd===4?r0+70:B1*U+60,yb=kd===4?560:bo*U+60;
      for(const y of [Math.round(bi*U*.35),Math.round(bi*U*.8)]){if(kd!==4||y<380){tie(xl,y,xl+(kd===4?230:pil&&st?390:130),y);tie(xr-130,y,xr,y)}}
      if(kd!==4)for(const x of [l0+90,r0-90])tie(x,yb-130,x,yb)}
    if(kd===5)R.iron.push({n:'damper',x0:R.cav.l-25,x1:R.cav.r+25,y0:-90,y1:R.cav.b+25,z0:R.z+BH+2,z1:R.z+BH+10});
    R.kind=r<=nr?(st?(r<=nr-4?'основа, ніша':'плита, ніша'):'ніша під дрова'):r===nr+1?'перемичка над нішею':r===nr+2?'тичком, торцями до себе':floor?'під топки':box?`топка, ряд ${r-fl0} з ${o.oh}`:kd<=3?'перемичка, звужуємо':kd<=8?'звужуємо до комина':'комин 51×38';
  }
  /* підказки; vid: секунда у відео */
  const T=(r,v,...t)=>{const R=rows[r-1];if(R){if(v)R.vid=v;R.todo.push(...t)}};
  const top=nr+2,lin=k0+1;
  T(1,26,'Перший ряд: перевір рівень, кути і діагоналі.',st?'Плиту й барбекю кладемо разом, одним рядом, щоб були перевʼязані.':'');
  T(2,32,'Половинки тепер з іншого боку: шви не один над одним.');
  T(3,40,'Розшивай шви одразу, поки розчин мʼякий.',st?'Середину під плитою закладай битою цеглою на розчині.':'');
  if(st){T(top-5,44,'Постав дверцята (топка й піддувало разом), вирівняй, закріпи дротом.','Звідси попільник: під дверцятами середину лишаємо порожню.');
    T(top-3,48,'Поклади рушту, навколо зазор 5–10 мм.','Ззаду цегла піднімається сходинкою до каналу.');
    T(top-2,62,'У стінці праворуч від топки лиши прохід: дим піде в канал.');
    T(top,62,'Над проходом кутник, далі рівняй верх під плиту.','Зверху чавунна плита на 2 конфорки і рамка з кутника.')}
  T(nr+1,56,'Над нішею поклади три кутники: спереду, посередині, ззаду.','Ззаду за переднім рядом цегла лежить углиб.');
  T(nr+2,56,'Спереду цегла торцями до себе. Разом із попереднім рядом це дно під топкою.');
  T(fl0,56,'Під топки з вогнетривкої, рівно по рівню.',st?`Ліворуч між двома стінками лиши канал 14×${Math.round((bi*U-U)/10)} для диму від плити.`:'');
  if(st)T(op0,72,'Стінку каналу зсередини рівно затри розчином.');
  for(let r=op0+1;r<=op1&&r<op0+6;r+=2)T(r,88,'Заклади 4 прутки під решітку, по два з боків.');
  T(op0+1,88,'Зовнішню і внутрішню стінку звʼязуй дротом.');
  T(lin,112,'Поклади 2 кутники над топкою, на них передній ряд.','Ззаду й збоку напускаємо всередину: половина цеглини лежить, половина висить.',st?'У стінці каналу лиши вікно: тут дим від плити заходить у комин.':'');
  T(lin+1,116,'Цей ряд закриває попередній: цегла лежить повністю.');T(lin+2,120,st?'Вікно перекрий кутником. Канал від плити тут закривається.':'Ззаду напускаємо ще на половину.','Затри все всередині, щоб дим ішов гладко.');
  T(lin+3,124,'Верх іде вужчий. Ззаду лишається сходинка.');T(lin+4,128,'Зверху на цей ряд клади рамку шибера, ручка до себе.');
  T(lin+5,142,'Перевір, чи шибер вільно ходить.');T(lin+8,152,'Комин: 5 цеглин у ряду, отвір 27×14. Перевіряй висок.');T(tot,220,'Зверху зроби ковпак від дощу.');
  for(const R of rows){R.todo=R.todo.filter(Boolean);if(R.vid==null)R.vid=(rows[R.r-2]||{}).vid||26;
    if(!R.todo.length)R.todo.push('Перекривай шви попереднього ряду.');
    if(o.stove==='right'){for(const b of R.b)b.x=Wm-b.x-b.dx;for(const i of R.iron){const a=i.x0;i.x0=Wm-i.x1;i.x1=Wm-a}for(const w of R.wire){w[0]=Wm-w[0];w[2]=Wm-w[2]}if(R.cav)R.cav={l:Wm-R.cav.r,r:Wm-R.cav.l,b:R.cav.b}}}
  const mx=x=>o.stove==='right'?Wm-x:x;
  return {rows,W:Wm,D:Dm,st,S:S*U,l0,r0,fl,fr,cx:mx(cx),mx,bi:bi*U,bo:bo*U,k0,fl0,op0,op1,nr,tot,floorZ:fl0*H-12,top:tot*H,wide:(k0+3)*H,plateZ:top*H+20,oh:o.oh*H,ow:r0-l0,chx:(O-2)*U,fa:(r0-l0)*o.oh*H/100};
}
/* скільки цілих купити: з однієї дві половинки */
function count(m){
  const res={fire:{full:0,cut:0,need:0},red:{full:0,cut:0,need:0},fill:0};
  for(const k of ['fire','red']){const bins=[],cuts=[];
    for(const R of m.rows)for(const b of R.b){if(b.fire!==(k==='fire'))continue;if(b.fill){res.fill+=b.len/250;continue}if(b.cut){res[k].cut++;cuts.push(b.len)}else res[k].full++}
    cuts.sort((a,b)=>b-a).forEach(l=>{const i=bins.findIndex(v=>v>=l+4);if(i<0)bins.push(BL-l);else bins[i]-=l+4});res[k].need=res[k].full+bins.length}
  res.fill=Math.ceil(res.fill);res.kg=Math.round((res.fire.need+res.red.need+res.fill)*4.5/50)*50;return res}
/* один шов у трьох рядах підряд (два бувають там, де цегла лежить тичком) */
function weak(m){const out=[];
  const face=(R,ax,at)=>{const q=ax==='x'?['x','dx','y','dy']:['y','dy','x','dx'],E=[...R.b].filter(b=>!b.fill),ex=at?Math.max(...E.map(b=>b[q[2]]+b[q[3]])):Math.min(...E.map(b=>b[q[2]])),f=E.filter(b=>Math.abs((at?b[q[2]]+b[q[3]]:b[q[2]])-ex)<2),j=new Set();
    for(const b of f){const e=b[q[0]]+b[q[1]];if(f.some(c=>Math.abs(c[q[0]]-e-J)<4))j.add(Math.round(e+5))};return {j:[...j],ex}};
  for(let i=2;i<m.rows.length;i++){const Z=m.rows[i-2],A=m.rows[i-1],R=m.rows[i];
    for(const [ax,at] of [['x',0],['x',1],['y',0],['y',1]]){const z=face(Z,ax,at),p=face(A,ax,at),n=face(R,ax,at);if(Math.abs(p.ex-n.ex)>5||Math.abs(z.ex-n.ex)>5)continue;for(const e of n.j)if(z.j.some(v=>Math.abs(v-e)<20)&&p.j.some(v=>Math.abs(v-e)<20)&&!out.some(w=>w.r===R.r&&w.ax===ax&&w.at===at&&Math.abs(w.pos-e)<20))out.push({r:R.r,ax,at,pos:e,z:R.z,ex:n.ex})}}
  return out}
function support(a,below){let s=0;for(const b of below)s+=Math.max(0,Math.min(a.x+a.dx,b.x+b.dx)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.dy,b.y+b.dy)-Math.max(a.y,b.y));return s/(a.dx*a.dy)}
root.BBQ={build,count,weak,support,H};
})(typeof window==='undefined'?globalThis:window);
