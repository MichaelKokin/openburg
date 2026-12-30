// Проверяем обычные входы, маршруты групп, повторный вход и выход из праздника.
import assert from 'node:assert/strict';
import {play} from '../../game/js/ny_dvor.js';
import {HEADS,BODIES} from '../../game/js/cast.js';
const square='p:dvortsovaya';
for(const mob of [true,false]){
 const npc=[],me={x:7061.8,z:72.4,yaw:-.991,pit:.22};
 let buttons=[],photos=0,snow=0;
 const N={zone:square,G:{npc},mob,me,t:0,ui:{toast(){}},snd:{noise(){}},spr(){},svet(){},
  near:(x,z,d)=>Math.hypot(me.x-x,me.z-z)<d,
  add(o){
   assert(HEADS[o.h]&&BODIES[o.b]);
   const n={...o,ny:1,done:1,yaw0:o.yaw};
   N.G.npc.push(n);return n
  },
  hand:n=>[n.x,n.sc*1.3,n.z],put:(k,x,y,z)=>{assert.equal(k,'ny:snez');assert([x,y,z].every(Number.isFinite));snow=Math.max(snow,y)},
  free:()=>true,floor:()=>.14,
  spot:(o,x,z,d,label,f)=>{if(N.near(x,z,d))buttons.push([label,f])},
  shoot:()=>photos++
 };
 const T=play(N),button=name=>{buttons=[];T.targets([]);assert.equal(buttons.length,1);assert.equal(buttons[0][0],name);buttons[0][1]()};
 T.enter(square);T.enter(square);T.frame();
 assert.equal(npc.length,19);
 assert.equal(npc.filter(n=>n.sc<.8).length,3);
 const poses=new Set(),moved=new Set();
 const start=npc.map(n=>[n.x,n.z]);
 let min=99,closest=[];
 for(let i=1;i<1100;i++){
  N.t=i*.05;
  if(i===90)button('Снять всех вместе');
  T.frame();
  for(const [j,n] of npc.entries()){
   assert(Math.hypot(n.x-7035,n.z-55)>8);
   assert(Number.isFinite(n.yaw0));poses.add(n.k);
   if(Math.hypot(n.x-start[j][0],n.z-start[j][1])>1.3)moved.add(j);
   for(let k=j+1;k<npc.length;k++){
    const d=Math.hypot(n.x-npc[k].x,n.z-npc[k].z);
    if(d<min){min=d;closest=[j,k,N.t]}
   }
  }
 }
 assert(min>.52,JSON.stringify({min,closest}));
 assert(poses.size>=8&&moved.size>=5&&snow>1.95);
 assert.equal(photos,1);me.x-=90;T.frame();assert(npc.slice(4).every(n=>n.hid));
 T.leave(square);assert.equal(N.G.npc.length,0);
 N.zone='street';T.enter('m');T.enter('m');Object.assign(me,{x:-19,z:9,yaw:3});
 for(let i=0;i<470;i++){
  N.t+=.05;T.frame();assert.equal(N.G.npc.length,3);
  assert(N.G.npc.every(n=>n.z>10&&n.z<11.6&&!n.hid));
 }
 Object.assign(me,{x:247.74,z:33.6});T.frame();assert(N.G.npc.every(n=>n.hid));
 button('Зажечь гирлянду');T.frame();button('Погасить гирлянду');
 T.leave('m');assert.equal(N.G.npc.length,0);
 console.log(mob?'Мобильный':'Десктоп',poses.size,'поз, разнесение групп',min.toFixed(2),'м. Снимок и гирлянда проверены.')
}
