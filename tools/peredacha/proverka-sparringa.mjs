// Быстрый прогон автомата раунда без браузера. Все события вызываются через P.
import assert from 'node:assert/strict';
import {HEADS,BODIES} from '../../game/js/cast.js';
import play from '../../game/places/ring/play.js';

function gym(){
 const events={},spots=[],actors=[],sounds=[],props=[],scores=[];
 let tick,menu=null,keys=null,panels=0,past,latest,closeCount=0,seed=5,fan=false;
 const P={
  store:{set(k,v){assert.equal(k,'fan');assert.equal(v,true);assert(!fan);fan=true},get:()=>fan},
  t:2,hand:'book3',me:{x:86.99,z:-56.37},mesh(){},
  rnd:()=>((seed=seed*16807%2147483647)/2147483647),
  person(o){
   assert(HEADS[o.look.h]&&BODIES[o.look.b],o.n+' — проверить каталог');
   const n={...o,x:7000+o.at[0],z:o.at[1]};actors.push(n);return n},
  prop(k,x,y,z,o){const p={k,x,y,z,on:true,...o};props.push(p);return p},
  borrow(k,n,b,f){const prev=P.hand;P.hand='ring:'+k;return()=>{if(P.hand==='ring:'+k)P.hand=prev}},
  spot(a,r,t,f,o){spots.push({t,f,o})},on(k,f){events[k]=f},
  go(id){assert.equal(id,'repin');events.leave()},
  sheet(title,text,buttons){menu={title,buttons}},
  spar({at,y,dir,arms,input,watch}){
   assert.equal(P.hand,watch?pastHand:'ring:glove');assert.deepEqual(at,[87.5,watch?-61.35:-62.78]);assert.equal(dir,0);
   assert(Math.abs(y+2.986)<.01);assert(!keys);keys=input;panels++;
   P.arms=arms;past=P.me;P.me={x:at[0],z:at[1]};
   return {ringside(){},view(...q){assert(q.every(Number.isFinite))},
    seats(i,red,blue,chosen,hint,phase,fan,next,queued){latest={stage:phase==='warm'?'watch':phase,next,queued,i,red,blue,chosen,hint,phase,can:phase==='warm'}},
    prep(stage,top,name,hint,selected){latest={stage,hint,selected}},
    show(i,n,you,other,hint,light){
    assert.equal(n,5);scores.push(latest={i,you,other,hint,light})
   },close(){assert(keys);keys=null;closeCount++;P.me=past}}
  },
  frame(f){tick=f},toast(){},look(){},move(x,z){P.me={x,z}},after(){},
  snd:{clap(){sounds.push('applause')},bell(){sounds.push('bell')},noise(d,o){sounds.push(o.f===478?'touch':(o.f===670||o.f===320)?'thump':'amb')},tone(){}}
 };
 play(P);
 const frame=(dt=1/60)=>{P.t+=dt;tick(dt,P.t)};
 const until=(f,dt)=>{let i=0;while(!f()&&i++<3800)frame(dt);assert(f(),'не дождались события '+JSON.stringify(latest))};
 const is=t=>spots.find(q=>(!q.o.when||q.o.when())&&(typeof q.t==='function'?q.t():q.t).startsWith(t));
 function choose(t){
  const pair=menu.buttons.find(b=>b[0].startsWith(t));assert(pair,t);menu=null;pair[1]?.()
 }
 let pastHand;
 function spectate(){pastHand=P.hand;assert(is('К рингу'));is('К рингу').f();frame();assert.equal(P.hand,pastHand);assert(keys)}
 function prepare(){spectate();keys('wrap');assert.equal(latest.stage,'wrap');assert.equal(P.hand,'ring:glove')}
 function wear(){prepare();until(()=>latest.stage==='pick');assert(!is('Удар'));assert(!is('Выйти'))}
 function start(){
  wear();keys('ring');until(()=>latest.stage==='salute');
  const g=sounds.length;keys('strike');keys('guard');for(let i=0;i<34;i++)frame();
  assert.equal(latest.stage,'salute');assert.equal(sounds.length,g);keys('bump');
  until(()=>P.arms.touch===1);assert.equal(latest.stage,'touch');until(()=>!latest.stage)
 }
 events.enter();
 return {P,is,sounds,scores,actors,props,until,frame,choose,events,start,wear,spectate,prepare,get fan(){return fan},
  get round(){return latest},get menu(){return menu},get key(){return keys},
  clean(){assert.equal(closeCount,panels);assert(!keys);assert(!is('Удар'));assert(!props.find(p=>p.k==='go').on)}
 }
}
for(const dt of [1/120,1/30,.05,.083]){
 const q=gym();
 q.start();
 const kostya=q.actors.find(n=>n.n==='Костя'),hands=kostya.ao.box;
 assert.equal(kostya.two.length,2);
 for(let i=1;i<=5;i++){
  q.until(()=>q.round.light==='guard',dt);assert.equal(q.round.i,i);q.key('guard');q.key('guard');
  q.until(()=>hands.jab>.8||hands.cross>.8,dt);assert(q.P.arms.guard>.7);
  q.until(()=>q.round.light==='strike',dt);
  q.key('strike');q.key('strike');q.key('guard');
  q.until(()=>q.P.arms.left>.7||q.P.arms.right>.7,dt);
  q.until(()=>q.round.you===i,dt);assert.equal(q.round.other,0)
 }
 q.until(()=>q.round.stage==='respect',dt);q.until(()=>q.P.arms.touch===1,dt);q.until(()=>q.menu,dt);
 assert.match(q.menu.title,/Вы выиграли · 5 : 0/);
 assert.equal(q.sounds.filter(s=>s==='bell').length,2);assert.equal(q.sounds.filter(s=>s==='thump').length,10);
 assert.equal(q.sounds.filter(s=>s==='touch').length,2);
 assert.equal(q.P.hand,'book3');q.clean();
 q.choose('Ещё');q.until(()=>q.menu,dt);assert.match(q.menu.title,/Костя выиграл · 0 : 5/);q.clean();
 q.choose('Выйти');assert.equal(q.P.hand,'book3');q.clean()
}
for(const way of ['quit','leave','change','same']){
 const q=gym();q.start();const stale=q.key;
 q.until(()=>q.round.light==='strike');q.key('strike');
 if(way==='change'){q.P.hand='cam';q.frame()}
 else if(way==='quit')q.key('quit');
 else q.events[way==='same'?'enter':'leave']();
 const len=q.scores.length;
 for(let i=0;i<70;i++){stale('strike');q.frame()}
 assert.equal(q.P.hand,way==='change'?'cam':'book3');assert.equal(q.scores.length,len);q.clean();
 q.start();stale('quit');assert(q.key);q.key('quit');q.clean()
}
{
 const q=gym();q.wear();q.key('bag');assert(!q.key);q.until(()=>q.is('Удар по груше'));
 q.events.leave();q.clean();
 q.start();q.until(()=>q.round.light==='guard');q.key('strike');q.key('guard');
 assert.match(q.round.hint,/закрылся/);q.until(()=>q.round.light==='strike');
 assert.equal(q.round.you,0);assert.equal(q.round.other,1);
 q.key('strike');q.until(()=>q.round.you===1);q.until(()=>q.menu);
 assert.match(q.menu.title,/Костя выиграл · 1 : 5/);q.clean()
}
for(const stage of ['watch','wrap','pick','walk','salute','touch','respect']){
 const q=gym();
 if(stage==='watch')q.spectate();
 else if(stage==='wrap')q.prepare();
 else if(stage==='respect'){q.start();q.until(()=>q.round.stage==='respect')}
 else{
  q.wear();
  if(stage!=='pick')q.key('ring');
  if(stage==='touch'){q.until(()=>q.round.stage==='salute');q.key('bump')}
 }
 q.until(()=>q.round.stage===stage);
 if(['wrap','pick','walk','salute','touch'].includes(stage)){
  q.key('guard');q.key('strike');assert(!q.sounds.includes('bell'));assert(!q.scores.length)
 }
 const old=q.key;
 q.key('quit');q.clean();assert.equal(q.P.hand,'book3');
 old('ring');old('bump');old('wrap');q.clean()
}
{
 const q=gym();q.wear();
 for(const n of [2,0,1]){q.key('pair'+n);assert.equal(q.P.arms.pair,n)}
 q.key('ring');q.until(()=>q.round.stage==='salute');q.key('bump');
 q.until(()=>q.menu);q.choose('Ещё');assert.equal(q.P.arms.pair,1);
 assert(!q.round.stage);q.key('quit');q.clean()
}
for(const prediction of [null,'red','blue']){
 const q=gym();q.spectate();const observer=q.key;
 assert(q.round.can);
 const players=q.actors.filter(n=>n.ao?.box);assert.equal(players.length,2);
 const start=players.map(n=>[n.x,n.z]);
 for(let i=0;i<420;i++)q.frame(.05);
 assert.equal(q.round.phase,'warm');assert(!q.sounds.includes('bell'));
 for(const [i,n] of players.entries())assert(Math.hypot(n.x-start[i][0],n.z-start[i][1])>.05);
 q.key('red');assert.match(q.round.hint,/записан.*Гриша/);
 q.key('blue');assert.match(q.round.hint,/записан.*Костя/);
 q.key('blue');assert.equal(q.round.chosen,null);
 if(prediction)q.key(prediction);
 q.key('gong');assert.equal(q.round.i,1);assert.equal(q.round.phase,'live');
 q.key('cheer');q.key('cheer');assert.equal(q.sounds.filter(s=>s==='applause').length,1);
 const motion=players.map(()=>({feet:0,turn:0,travel:0,reach:0}));
 while(q.round.i<5&&q.P.t<41){
  q.frame();
  for(const [i,n] of players.entries()){
   const m=motion[i],b=n.ao.box;
   m.turn=Math.max(m.turn,Math.abs(b.slip));m.feet=Math.max(m.feet,b.lf[1],b.rf[1]);
   m.travel=Math.max(m.travel,Math.hypot(n.x-start[i][0],n.z-start[i][1]));
   m.reach=Math.max(m.reach,b.jab,b.cross)
  }
 }
 for(const m of motion)assert(m.turn>.5&&m.feet>1&&m.travel>.6&&m.reach>.6,JSON.stringify(m));
 assert.equal(q.round.can,false);q.key('red');assert.equal(q.round.chosen,prediction);
 q.key('quit');q.frame();q.spectate();observer('wrap');assert.equal(q.round.i,5);
 q.until(()=>q.round.phase==='done');const {red,blue}=q.round;
 assert.equal(red+blue,7);assert.equal(q.fan,prediction===(red>blue?'red':'blue'));
 assert.match(q.round.hint,/выиграл/);
 if(prediction)assert.match(q.round.hint,q.fan?/Угадали/:/Не угадали/);
 for(let i=0;i<600;i++)q.frame();
 assert.equal(q.round.phase,'done');
 q.key('again');assert.equal(q.round.chosen,null);assert(q.round.can);
 const souvenir=q.fan;
 q.key('red');q.key('gong');q.until(()=>q.round.phase==='done');assert.equal(q.fan,souvenir||q.round.red>q.round.blue);
 q.events.leave();q.clean()
}
{
 const q=gym();q.start();q.until(()=>q.round.light==='guard');
 q.key('slip');q.until(()=>q.round.hint==='Мимо!');assert.equal(q.round.other,0);
 q.until(()=>q.round.light==='strike');q.key('strike');q.until(()=>q.round.you===1);
 q.key('quit');q.clean()
}
// Медленный путь от двери. На табло уже появился счёт. Даже последняя
// секунда матча не даёт записать прогноз на играющую пару задним числом.
for(const delay of [6,12,19]){
 const q=gym();
 for(let i=0;i<delay*20;i++)q.frame(.05);
 q.spectate();assert(q.round.next);assert.match(q.round.hint,/следующий бой/i);
 q.key('red');q.key('blue');q.key('gong');
 assert.equal(q.round.chosen,null);assert.equal(q.round.queued,'blue');
 q.until(()=>q.round.phase==='done');
 assert(!q.fan);assert(!q.round.hint.includes('Угадали'));
 q.key('again');assert.equal(q.round.phase,'warm');assert.match(q.round.hint,/записан.*Костя/);
 assert.equal(q.round.red+q.round.blue,0);
 q.key('gong');q.key('red');assert.equal(q.round.chosen,'blue');
 q.until(()=>q.round.phase==='done');
 assert.equal(q.fan,q.round.blue>q.round.red);q.events.leave();q.clean()
}
console.log('Проверены раунд с разным шагом времени, касания, блок, уклон, ответ, реванш, возврат вещи, отмены, груша, движения обоих боксёров, прогноз до гонга и один фантик.');
