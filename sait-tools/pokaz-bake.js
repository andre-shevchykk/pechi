/* Готові варіанти грубки для показу на головній (sait/pokaz-data.js): розміри в межах програми (70–130 см); лише вигляд, без порядовки, розмірів різаної цегли й матеріалів.
   Запуск: node sait-tools/pokaz-bake.js */
const fs=require('fs'),path=require('path');require('../prohrama/public/grubka/model.js');const G=globalThis.Grubka,r=Math.round;
const LS=[700,900,1100,1300],ES=[6,8,9],CH=['front','back','brick'],rows=[],idx=new Map(),V={};
const add=s=>{const k=JSON.stringify(s);if(!idx.has(k)){idx.set(k,rows.length);rows.push(s)}return idx.get(k)};
for(const L of LS)for(const edge of ES)for(const c of CH){
  const m=G.build({L,edge:c==='back'?Math.max(7,edge):edge,tops:2,pairs:L<1000?3:L<1150?4:5,door:'razom',cx:c==='back'?L-163:0,cy:255,damp:c==='back'?'left':'front',mat:'fire',clean:'left',chim:c==='brick'?'brick':'pipe',skin:'no'});
  const z=m.zones,mid=q=>(q.a+q.b)/2,ui=z.map((q,i)=>i).filter(i=>i>0&&z[i].dir>0),dn=z.filter(q=>q.dir<0);
  const zt=m.zOf(m.last)+30,zb=m.zOf(m.first)+130,f=mid(z[0]),ud=mid(z[ui[0]]),dd=mid(dn[dn.length-1]),y2=m.zOf(m.last+2);
  const end=m.lay?[[f,y2+30],[f+60,y2+120],[m.cx-120,y2+120],[m.cx,m.H-20]]:[[f,zt],[m.cx,m.H+40]];
  const p=[[270,430],[ud-60,m.zOf(m.first)-150],[ud,m.zOf(m.first)+30],[ud,zt-140],[ud-50,zt],[dd+45,zt],[dd,zt-140],[dd,zb+110],[dd-45,zb-20],[f+35,zb-20],[f,zb+130],...end].map(a=>a.map(r));
  V[[L,edge,c]]={H:r(m.H),t:r(m.top),c:[r(m.cx),r(m.cy)],p,z:m.rows.map(R=>r(R.z)),r:m.rows.map(R=>add({b:R.b.flatMap(b=>[b.x,b.y,b.z-R.z,b.dx,b.dy,b.dz,b.fire?1:0].map(r)),i:R.iron.map(i=>Object.fromEntries(Object.entries(i).map(([k,v])=>[k,typeof v!=='number'?v:/^z/.test(k)?r(v-R.z):r(v)]))),...(R.wire.length?{w:R.wire.flat().map(r)}:{})}))}}
const out='window.POKAZ='+JSON.stringify({W:G.B,clip:G.CY1+4,rows,V})+';\n';fs.writeFileSync(path.join(__dirname,'../sait/pokaz-data.js'),out);console.log(rows.length,out.length);
