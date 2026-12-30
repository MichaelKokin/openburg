// Спортивный зал. За пределами зала нет ни управления боем, ни перчаток.
// Соперник — местный персонаж. Попадания дают очки, не меняют состояние других гостей.
export default function play(P){
 const X=87.5,Y=-3.2,Z=-61,A=(x,z)=>[X+x,Z+z],bag=A(0,2.31);
 const glove='ring:glove',punches=5;
 function mitt(k,s,c,cuff,npc=false){
  P.mesh(k,(m,M)=>{
   // Система координат хвата различается для правой и левой кисти.
   m.push();if(npc&&s===1)m.RY(-Math.PI/2);
   m.set(M.LEATHER,c).push().S(.97,1.04,1.12).sphere(.003,.008,.021,.103,15);m.pop();
   m.set(M.LEATHER,cuff).push().S(.85,1.07,1.35).sphere(s*.078,-.027,.007,.047,12);m.pop();
   m.RX(Math.PI/2).S(1,1,.91);
   m.set(M.LEATHER,cuff).lathe([[0,-.146],[.07,-.146],[.078,-.141],[.081,-.076],[.076,-.065]],16);
   m.set(M.LEATHER,0xc8bc9e).lathe([[.081,-.118],[.082,-.103]],16);
   m.set(M.LEATHER,c).lathe([[.075,-.068],[.088,-.037],[.09,0]],16);
   m.pop()
  })
 }
 mitt('glove',1,0x9e3024,0x611e19);mitt('left',-1,0x9e3024,0x611e19);
 mitt('blueR',1,0x274778,0x253147,true);mitt('blueL',-1,0x274778,0x253147,true);
 function sack(k,c,band){
  P.mesh(k,(m,M)=>{
   const cord=(a,b,r,c)=>m.set(M.METAL,c).tube([a,b],r,6);
   // Кольцо, четыре цепи, провисшая кожа и ремонт изолентой.
   cord([0,.045,0],[0,-.196,0],.017,0x454239);
   for(const a of [-1,1])for(const b of [-1,1]){
    cord([0,-.175,0],[a*.14,-.592,b*.14],.009,0x71664f);
    cord([a*.14,-.56,b*.14],[a*.161,-.712,b*.161],.021,0x352826)
   }
   m.set(M.LEATHER,c).lathe([[0,-2.16],[.125,-2.15],[.209,-2.08],[.25,-1.89],[.24,-1.56],[.218,-1.39],[.226,-1.21],[.231,-.67],[.194,-.57],[0,-.562]],22);
   for(const [y,r] of [[-1.955,.253],[-.762,.235]])m.set(M.LEATHER,0x342927).lathe([[r,y],[r,y+.091]],22);
   m.push().RZ(k==='pear'?-.014:.06);
   m.set(M.LEATHER,band).lathe([[.239,-1.434],[.24,-1.312]],22);
   m.set(M.LEATHER,0x42332a).lathe([[.241,-1.421],[.241,-1.403]],22);
   m.pop();
   for(const s of [-1,1]){
    cord([s*.181,-.755,.149],[s*.17,-1.297,.154],.005,0x352727);
    cord([s*.171,-1.437,.16],[s*.184,-1.856,.173],.005,0x392c28)
   }
   for(let j=0;j<24;j++){
    const a=1.5*Math.sin(j*21),y=-1.52-.26*(.5+.5*Math.cos(j*2.7));
    m.push().T(0,y,0).RY(a).RZ(Math.sin(j));
    m.set(M.LEATHER,j%4?0x72503c:0x493729).quad([-.017,0,.248],[.031+.015*Math.sin(j),0,0],[0,.006+.01*Math.abs(Math.cos(j)),0]);
    m.pop()
   }
  })
 }
 sack('pear',0x783c2d,0xc0ad8e);sack('old',0x403531,0x625448);
 P.mesh('go',(m,M)=>m.set(M.EMIT,0xffd06a,2.5).lathe([[.245,-1.41],[.245,-1.306]],22));
 const hang=(k,x,o)=>P.prop(k,X+x,Y+2.826,bag[1],{room:'club',...o});
 const pear=hang('pear',0),signal=hang('go',0,{on:false});
 hang('old',2.24,{dir:149});hang('pear',3.85,{dir:203});
 const pair=[-1,1].map(s=>P.prop(s<0?'left':'glove',X-1.333+s*.114,Y+.623,Z+3.138,{room:'club',dir:157+s*17,rx:-.45}));
 const coach=P.person({n:'Тренер',at:A(-1.52,2.14),y:Y,dir:149,room:'club',k:'stand',g:'m',quiet:2,look:{h:'m13',b:'m06',top:0x34423a,bot:0x393631}});
 const second=P.person({n:'Секундант',at:A(4.43,-1.31),y:Y,dir:260,sit:.472,room:'club',k:'sitread',g:'f',quiet:2,look:{h:'f09',b:'f08',top:0x976d35}});
 const rival=P.person({n:'Костя',at:A(0,-3.12),y:Y+.214,dir:180,room:'club',k:'boxing',g:'m',quiet:2,two:['blueR','blueL'],look:{h:'m07',b:'m01',top:0x51677b,bot:0x2d3539}});
 const home={x:rival.x,z:rival.z},pose={};
 rival.ao={box:pose};
 let release=null,worn=false,running=false,ready=false,hits=0,next=0,hit=-10,applause=-10,score=0,at=0;
 let duel=null;
 function stopGloves(){
  release?.();release=null;worn=false;
  for(const q of pair)q.on=true
 }
 function stop(){
  const old=duel;duel=null;
  old?.panel.close();
  ready=running=signal.on=false;stopGloves();
  coach.k='stand';second.k='sitread';applause=-10;
  Object.assign(pose,{jab:0,cross:0,cover:0,slip:0});Object.assign(rival,home);rival.sm=.24
 }
 function putOn(){
  if(worn)return;
  wear();coach.k='wave';
  if(!P.spar){P.look(bag,Y+1.47);P.toast('Пять ударов по груше','Бейте, когда загорится полоса');return}
  choose()
 }
 function choose(){
  P.sheet('Тренировка','Костя — игровой соперник. Блокируйте его удар и отвечайте, когда он откроется. Пять обменов, по очку за попадание.',[
   ['Спарринг с Костей',fight],['Груша · 5 ударов',start],['Выйти из клуба',exit]
  ])
 }
 function exit(){stop();P.go('repin')}
 function sound(block){
  P.snd.noise(block?.064:.098,{v:block?.054:.094,f:block?670:320});
  P.snd.tone(block?139:93,.106,{v:block?.044:.095,f2:53})
 }
 // Обычная тренировка сохранена и запускается отдельно от спарринга.
 function start(){
  if(!worn||P.hand!==glove||duel||running||P.t-hit<.48)return;
  P.move(X-.06,Z+3.46,Y,3);P.look(bag,Y+1.47);coach.k='watch';second.k='sit';
  ready=false;running=true;hits=score=0;next=P.t+1.32;
  P.toast('Пять ударов по груше','Бейте, когда загорится полоса')
 }
 function strike(){
  if(!worn||!running||P.hand!==glove||!ready||duel)return;
  ready=false;signal.on=false;hits++;hit=P.t;
  if(hit-at<.68)score++;
  P.act('cheers',.36);sound(false);
  if(hits===punches){
   ready=signal.on=false;running=false;applause=P.t;coach.k='clap';second.k='sitclap';
   P.toast('Раунд окончен','В ритм — '+score+' из 5. Выход за спиной');
   P.snd.clap();P.after(.48,()=>{if(applause===hit)stopGloves()})
  }else next=hit+[0,1.06,1.66,1.24,1.48][hits]
 }
 // Дистанция до соперника меняется вместе с шагом. Цель — поймать момент для ответа.
 const rounds=5;
 function fight(){
  if(!worn||P.hand!==glove||duel||running||!P.spar)return;
  const d={i:1,you:0,other:0,phase:'ready',age:0,clock:0,last:-2,threw:-2,blocked:false,arms:{},side:'right'};
  d.panel=P.spar({at:A(0,-1.78),y:Y+.214,dir:0,pit:-.125,arms:d.arms,input:cmd=>input(d,cmd)});
  if(!d.panel)return;
  duel=d;coach.k='watch';second.k='sit';rival.sm=.12;
  stage(d,'ready',1.45,'Перчатки к подбородку');
  P.snd.bell()
 }
 function show(d,hint,light){d.panel.show(d.i,rounds,d.you,d.other,hint,light)}
 function stage(d,name,length,hint,light){
  d.phase=name;d.age=0;d.length=length;show(d,hint,light)
 }
 function input(d,cmd){
  if(duel!==d||!worn||P.hand!==glove)return;
  if(cmd==='quit'){stop();P.toast('Сошли с ринга','Перчатки у тренера. Выход за спиной');return}
  if(d.clock-d.last<.42||!['wind','answer'].includes(d.phase)||d.pending||d.scored)return;
  if(cmd==='guard'){
   if(d.blocked||d.phase!=='wind')return;
   d.blocked=true;d.last=d.clock;show(d,'Блок поставлен');return
  }
  if(cmd!=='strike'||d.blocked&&d.phase==='wind')return;
  d.last=d.threw=d.clock;
  d.side=d.side==='left'?'right':'left';
  if(d.phase==='answer'){d.pending=true;return}
  d.parry=d.clock;sound(true);show(d,'Костя закрылся. Блок!','guard')
 }
 function finish(d){
  stop();coach.k='clap';second.k='sitclap';applause=P.t;
  P.snd.clap();
  const result=d.you===d.other?'Ничья':d.you>d.other?'Вы выиграли':'Костя выиграл';
  P.sheet(result+' · '+d.you+' : '+d.other,'Пять обменов. Перчатки вернулись к тренеру.',[
   ['Ещё раунд',()=>{if(!worn){wear();fight()}}],['Остаться в зале'],['Выйти из клуба',exit]
  ])
 }
 function wear(){
  release=P.borrow('glove','Боксёрские перчатки','Вернуть',stop);worn=true;
  for(const q of pair)q.on=false
 }
 const ramp=t=>{const x=Math.min(1,Math.max(0,t));return x*x*(3-2*x)};
 const pulse=(t,up,down)=>ramp(t/up)*ramp((up+down-t)/down);
 function exchange(d,dt){
  // Не засчитываем удары во время загрузки или возвращения из фона.
  const step=Math.min(dt,.1);d.age+=step;d.clock+=step;
  const t=d.age,u=t/d.length;
  if(d.pending&&d.clock-d.threw>=.175){
   d.pending=false;d.scored=true;d.recoil=d.clock;d.you++;sound(false);show(d,'Попадание! +1')
  }
  if(u>=1&&!d.pending){
   switch(d.phase){
    case 'ready':case 'reset':
     d.blocked=d.scored=false;d.right=P.rnd()<.48;
     stage(d,'wind',1.08+P.rnd()*.41,d.right?'Костя бьёт правой. Блок!':'Костя бьёт левой. Блок!','guard');break;
    case 'wind':
     d.impact=d.clock;sound(d.blocked);
     if(!d.blocked)d.other++;
     stage(d,'contact',.41,d.blocked?'Удар в блок':'Очко Косте');break;
    case 'contact':
     stage(d,'answer',d.blocked?1.39:1.04,'Открылся! Ваш удар','strike');break;
    case 'answer':
     if(d.i===rounds){P.snd.bell();stage(d,'end',1.05,'Гонг!');break}
     d.i++;stage(d,'reset',.69+P.rnd()*.37,'Следующий обмен');break;
    case 'end':finish(d);return
   }
  }
  const clock=d.clock,a=d.age,v=a/d.length,wind=d.phase==='wind',impact=clock-(d.impact??-2);
  const reach=wind?ramp((a-d.length+.245)/.245):ramp(1-impact/.34);
  const load=wind?ramp(v*3.1)*(1-reach):0;
  const open=d.phase==='answer'?ramp(a/.18)*ramp((d.length-a)/.2):0;
  const back=pulse(clock-(d.recoil??-2),.12,.33),parry=pulse(clock-(d.parry??-2),.16,.19);
  pose.jab=d.right?0:reach-.145*load;pose.cross=d.right?reach-.128*load:0;
  pose.cover=Math.max(parry,wind?.26:0)-open*.45;
  pose.slip=(d.right?1:-1)*(.51*load-.44*reach+back*.85);
  rival.x=home.x+.13*Math.sin(clock*2.35)*(1-reach)*(1-open);
  rival.z=home.z+.4*reach+.32*open-.093*load-.12*back;
  d.arms.guard=d.blocked?(wind?ramp((clock-d.last)/.123):ramp(1-impact/.33)):0;
  const thrust=pulse(clock-d.threw,.178,.26);
  d.arms.left=d.side==='left'?thrust:0;d.arms.right=d.side==='right'?thrust:0
 }
 const free=()=>!duel&&!running;
 P.spot(A(-1.16,2.81),2.57,'Взять перчатки',putOn,{when:()=>!worn,pr:2.6,y:Y});
 P.spot(bag,2.95,()=>!running?(P.spar?'Выбрать тренировку':'Начать раунд'):ready?'Удар по груше · '+(hits+1)+'/5':'Ждите гонга',()=>{
  if(duel||!worn)return;
  if(running)strike();else if(P.spar)choose();else start()
 },{when:()=>worn&&!duel&&(running||P.t-hit>=.48),pr:3,y:Y});
 P.spot(A(-2.26,3.6),2.45,'Вернуть перчатки',stop,{when:()=>worn&&free(),y:Y});
 P.spot(A(0,5.87),2.85,'Выйти на Васильевский',exit,{when:()=>!duel,pr:.2,y:Y});
 P.frame((dt,t)=>{
  if(worn&&(P.hand!==glove||(!duel&&!P.open&&Math.hypot(P.me.x-X,P.me.z-bag[1])>3.1)))stop();
  if(duel){exchange(duel,dt);return}
  if(running&&!ready&&t>=next){ready=signal.on=true;at=t;P.snd.bell()}
  const u=t-hit;
  pear.rx=signal.rx=u<3?.265*Math.sin(5.2*u)*Math.exp(-1.72*u):0;
  if(t-applause>2.65&&coach.k==='clap'){coach.k='stand';second.k='sitread'}
 });
 P.on('enter',()=>{stop();hit=-10;pear.rx=signal.rx=0});P.on('leave',stop)
}
