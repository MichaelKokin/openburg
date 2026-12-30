// Тренировка только в зале. Никаких целей на прохожих и сетевых команд.
export default function play(P){
 const X=87.5,Y=-3.2,Z=-61,A=(x,z)=>[X+x,Z+z],bag=A(0,2.31);
 const glove='ring:glove',punches=5;
 P.mesh('glove',(m,M)=>{
  m.set(M.LEATHER,0xbc331f).push().S(1,1.14,1.05).sphere(.005,.008,.021,.099,15);m.pop();
  m.set(M.LEATHER,0x972719).sphere(.081,-.014,.011,.044,12);
  m.rbox(-.074,-.1,-.101,.075,.05,.024,.044);
  m.set(M.LEATHER,0x691b16).rbox(-.086,-.071,-.142,.081,.063,-.063,.024);
  m.set(M.SMOOTH,0xffdbac).rbox(-.088,-.076,-.131,.084,.069,-.107,.011);
 });
 P.mesh('pear',(m,M)=>{
  const cord=(a,b,r,c)=>m.set(M.METAL,c).tube([a,b],r,7);
  cord([0,0,0],[0,-.34,0],.021,0x858073);
  for(const a of [-1,1])for(const b of [-1,1])cord([0,-.31,0],[a*.14,-.739,b*.14],.01,0xb7956f);
  m.set(M.LEATHER,0xa13d28).lathe([[0,-2.36],[.137,-2.34],[.203,-2.29],[.245,-2.16],[.235,-.83],[.205,-.71],[0,-.7]],24);
  for(const y of [-2.18,-.95])m.set(M.LEATHER,0x422321).lathe([[.247,y],[.247,y+.126]],24);
  m.set(M.LEATHER,0xefd2a1).lathe([[.247,-1.69],[.247,-1.57]],24);
  m.set(M.LEATHER,0x692a20).lathe([[.248,-1.65],[.248,-1.611]],24);
 });
 P.mesh('go',(m,M)=>m.set(M.EMIT,0xffd06a,2.5).lathe([[.25,-1.69],[.25,-1.57]],24));
 const pear=P.prop('pear',X,Y+3.19,bag[1],{room:'club'}),signal=P.prop('go',X,Y+3.19,bag[1],{room:'club',on:false});
 const pair=[-1,1].map(s=>P.prop('glove',X-1.6+s*.114,Y+1.15,Z+3.31,{room:'club',dir:157+s*17,rx:-.8}));
 const coach=P.person({n:'Тренер',at:A(-1.65,2.51),y:Y,dir:138,room:'club',k:'stand',g:'m',quiet:2,look:{h:'m13',b:'m07',top:0x224557}});
 const second=P.person({n:'Секундант',at:A(4.43,-1.31),y:Y,dir:260,sit:.485,room:'club',k:'sitread',g:'f',quiet:2,look:{h:'f09',b:'f08',top:0xe98e36}});
 let release=null,worn=false,running=false,ready=false,hits=0,next=0,hit=-10,applause=-10,score=0,at=0;
 function stopGloves(){
  release?.();release=null;worn=false;
  for(const q of pair)q.on=true
 }
 function stop(){
  ready=running=signal.on=false;stopGloves();
  coach.k='stand';second.k='sitread';applause=-10
 }
 function putOn(){
  if(worn)return;
  release=P.borrow('glove','Боксёрские перчатки','Вернуть',stop);worn=true;
  for(const q of pair)q.on=false;
  coach.k='wave';P.look(bag,Y+1.54);
  P.toast('Пять ударов по груше','Бейте, когда загорится полоса')
 }
 function start(){
  if(!worn||P.hand!==glove||running||P.t-hit<.48)return;
  P.move(X-.06,Z+3.46,Y,3);P.look(bag,Y+1.5);coach.k='watch';second.k='sit';
  ready=false;running=true;hits=score=0;next=P.t+1.32
 }
 function strike(){
  if(!worn||!running||P.hand!==glove||!ready)return;
  ready=false;signal.on=false;hits++;hit=P.t;
  if(hit-at<.68)score++;
  P.act('cheers',.36);P.snd.noise(.102,{v:.12,f:347});P.snd.tone(88,.11,{v:.115,f2:43});
  if(hits===punches){
   ready=signal.on=false;running=false;applause=P.t;coach.k='clap';second.k='sitclap';
   P.toast('Раунд окончен','В ритм — '+score+' из 5. Выход за спиной');
   P.snd.clap();P.after(.48,()=>{if(applause===hit)stopGloves()})
  }else next=hit+[0,1.06,1.66,1.24,1.48][hits]
 }
 P.spot(A(-1.16,2.81),2.57,'Взять перчатки',putOn,{when:()=>!worn,pr:2.6,y:Y});
 P.spot(bag,2.95,()=>!running?'Начать раунд':ready?'Удар по груше · '+(hits+1)+'/5':'Ждите гонга',()=>running?strike():start(),{when:()=>worn&&(running||P.t-hit>=.48),pr:3,y:Y});
 P.spot(A(-2.26,3.6),2.45,'Вернуть перчатки',stop,{when:()=>worn,y:Y});
 // Порог на три метра ниже тротуара. Точку выхода задаём на полу подвала.
 P.spot(A(0,5.87),2.85,'Выйти на Васильевский',()=>P.go('repin'),{pr:.2,y:Y});
 P.frame((dt,t)=>{
  if(worn&&(P.hand!==glove||Math.hypot(P.me.x-X,P.me.z-bag[1])>3.1))stop();
  if(running&&!ready&&t>=next){ready=signal.on=true;at=t;P.snd.bell()}
  const u=t-hit;
  pear.rx=signal.rx=u<3?.265*Math.sin(5.2*u)*Math.exp(-1.72*u):0;
  if(t-applause>2.65&&coach.k==='clap'){coach.k='stand';second.k='sitread'}
 });
 P.on('enter',()=>{stop();hit=-10;pear.rx=signal.rx=0});P.on('leave',stop)
}
