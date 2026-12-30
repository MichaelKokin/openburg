// Быстрый прогон автомата раунда без браузера. Все события вызываются через P.
import assert from 'node:assert/strict';
import play from '../../game/places/ring/play.js';

function gym(){
 const events={},spots=[],actors=[],sounds=[],props=[],scores=[];
 let tick,menu=null,keys=null,panels=0,past,latest,closeCount=0,seed=5;
 const P={
  t:2,hand:'book3',me:{x:86.99,z:-56.37},mesh(){},
  rnd:()=>((seed=seed*16807%2147483647)/2147483647),
  person(o){const n={...o,x:7000+o.at[0],z:o.at[1]};actors.push(n);return n},
  prop(k,x,y,z,o){const p={k,x,y,z,on:true,...o};props.push(p);return p},
  borrow(k,n,b,f){const prev=P.hand;P.hand='ring:'+k;return()=>{if(P.hand==='ring:'+k)P.hand=prev}},
  spot(a,r,t,f,o){spots.push({t,f,o})},on(k,f){events[k]=f},
  go(id){assert.equal(id,'repin');events.leave()},
  sheet(title,text,buttons){menu={title,buttons}},
  spar({at,y,dir,arms,input}){
   assert.equal(P.hand,'ring:glove');assert.deepEqual(at,[87.5,-62.78]);assert.equal(dir,0);
   assert(Math.abs(y+2.986)<.01);assert(!keys);keys=input;panels++;
   P.arms=arms;past=P.me;P.me={x:at[0],z:at[1]};
   return {show(i,n,you,other,hint,light){
    assert.equal(n,5);scores.push(latest={i,you,other,hint,light})
   },close(){assert(keys);keys=null;closeCount++;P.me=past}}
  },
  frame(f){tick=f},toast(){},look(){},move(x,z){P.me={x,z}},after(){},
  snd:{clap(){sounds.push('applause')},bell(){sounds.push('bell')},noise(){sounds.push('thump')},tone(){}}
 };
 play(P);
 const frame=(dt=1/60)=>{P.t+=dt;tick(dt,P.t)};
 const until=(f,dt)=>{let i=0;while(!f()&&i++<3800)frame(dt);assert(f(),'не дождались события '+JSON.stringify(latest))};
 const is=t=>spots.find(q=>(!q.o.when||q.o.when())&&(typeof q.t==='function'?q.t():q.t).startsWith(t));
 function choose(t){
  const pair=menu.buttons.find(b=>b[0].startsWith(t));assert(pair,t);menu=null;pair[1]?.()
 }
 function wear(){assert(is('Взять'));is('Взять').f();assert.equal(P.hand,'ring:glove');assert(!keys);assert(menu)}
 function start(){wear();choose('Спарринг');assert(keys);assert(!is('Удар'));assert(!is('Выйти'))}
 events.enter();
 return {P,is,sounds,scores,actors,props,until,frame,choose,events,start,wear,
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
 q.until(()=>q.menu,dt);
 assert.match(q.menu.title,/Вы выиграли · 5 : 0/);
 assert.equal(q.sounds.filter(s=>s==='bell').length,2);assert.equal(q.sounds.filter(s=>s==='thump').length,10);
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
 const q=gym();q.wear();q.choose('Груша');assert(!q.key);q.until(()=>q.is('Удар по груше'));
 q.events.leave();q.clean();
 q.start();q.until(()=>q.round.light==='guard');q.key('strike');q.key('guard');
 assert.match(q.round.hint,/закрылся/);q.until(()=>q.round.light==='strike');
 assert.equal(q.round.you,0);assert.equal(q.round.other,1);
 q.key('strike');q.until(()=>q.round.you===1);q.until(()=>q.menu);
 assert.match(q.menu.title,/Костя выиграл · 1 : 5/);q.clean()
}
console.log('Спарринг. 4 шага времени, обе стороны счёта, повтор, выход, смена вещи, уход посреди удара, старые кнопки, груша — проверено')
