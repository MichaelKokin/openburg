// Спортивный зал. За пределами зала нет ни управления боем, ни перчаток.
// Соперник — местный персонаж. Попадания дают очки, не меняют состояние других гостей.
export default function play(P){
 const X=87.5,Y=-3.2,Z=-61,A=(x,z)=>[X+x,Z+z],bag=A(0,2.31);
 const glove='ring:glove',punches=5;
 function mitt(k,s,c,cuff,wax,npc=false){
  P.mesh(k,(m,M)=>{
   const {PI,abs,sin,cos,hypot}=Math;
   // z вдоль предплечья. Контур поперечного сечения меняется от ремешка
   // через изгиб ладони к плоской ударной части. У большого пальца свой шов.
   m.push();
   if(npc){if(s===1)m.RY(-PI/2);m.RZ(s===1?PI/2:PI)}
   const power=v=>Math.sign(v)*abs(v)**.76;
   function leather(color,profile,n=20){
    const first=m.n;
    m.set(M.LEATHER,color);
    function point(i,t){
     const [z,w,h,x=0,y=0]=profile[i];
     return [(x*s+w*power(cos(t)))*.001,(y+h*power(sin(t)))*.001,z*.001]
    }
    const diff=(a,b)=>a.map((v,i)=>v-b[i]);
    for(let i=0;i<profile.length;i++)for(let j=0;j<=n;j++){
     const a=j*PI*2/n,p=point(i,a);
     const [x,y,z]=diff(point(i,a+.07),point(i,a-.07));
     const [u,v,w]=diff(point(Math.min(i+1,profile.length-1),a),point(Math.max(0,i-1),a));
     const X=y*w-z*v,Y=z*u-x*w,Z=x*v-y*u,l=hypot(X,Y,Z)||1;
     m.v(...p,X/l,Y/l,Z/l,a*.069,p[2]);
     if(i&&j){const q=first+i*(n+1)+j;m.tri(q-n-2,q-n-1,q);m.tri(q-n-2,q,q-1)}
    }
    return point
   }
   const shape=[[-76,48,42],[-54,60,54,0,6],[-27,67,61,-4,10],[2,74,65,-6,15],
    [39,80,68,-7,16],[70,80,68,-7,13],[89,76,63,-7,9],[106,64,52,-7,6],[116,43,32,-7,6],[119,.1,.1,-7,4]];
   const top=leather(c,shape,24);
   const line=(col,p,r=.0015)=>m.set(M.LEATHER,col).tube(p,r,5);
   for(const a of [-.24,PI+.24]){
    line(cuff,shape.map((_,i)=>top(i,a)),.0025);
    for(let i=1;i<7;i++){
     const u=top(i,a),v=top(i+1,a);
     for(const j of [0,.5])line(wax,[j,j+.25].map(t=>u.map((p,h)=>p+(v[h]-p)*t)),.00076)
    }
   }
   // Согнутые пальцы под накладкой и пришитый к ней большой палец.
   leather(cuff,[[-29,15,4,0,-41],[-12,54,20,-8,-43],[14,63,26,-12,-45],[44,64,29,-11,-42],[67,61,23,-9,-41],[91,35,10,-7,-37]],16);
   leather(c,[[-62,6,6,48,-10],[-45,21,21,60,-18],[-13,26,30,67,-31],[17,28,31,65,-39],
    [41,25,26,57,-42],[56,17,14,46,-46],[65,3,4,39,-47]],14);
   line(cuff,[[s*.063,-.035,-.054],[s*.079,-.055,-.023],[s*.074,-.068,.022],[s*.047,-.063,.052]],.002);
   for(let i=0;i<9;i++){
    const a=1.2+.49*sin(i*8+s),f=3+i%4;
    line(i%3?c:wax,[top(f,a),top(f,a+.051+.06*abs(sin(i)))],.0009)
   }
   leather(0x331d1b,[[-151,.1,.1],[-151,44,40]],20);
   leather(cuff,[[-151,44,40],[-149,63,54],[-145,66,55],[-68,63,54],[-61,60,52]],20);
   leather(c,[[-138,65,56],[-135,67,58],[-82,66,57],[-78,63,54]],20);
   // Окантовка, швы, ремень и тканевая нашивка.
   for(const z of [-143,-76])leather(0xddcfac,[[z-3,66,56],[z-1,67,57],[z+2,67,57],[z+3,66,56]]);
   m.set(M.LEATHER,cuff).rbox(-.049,.05,-.136,.045,.062,-.082,.005);
   m.set(M.SMOOTH,0xd7c9a9).rbox(-.036,.061,-.13,.032,.064,-.09,.002);
   for(let i=-1;i<2;i++)m.set(M.LEATHER,i?cuff:c).box(-.025,.064,-.112+i*.008,.021,.065,-.108+i*.008);
   for(let i=0;i<6;i++)for(const a of [-1,1]){
    const z=-.139+i*.011;
    line(0xe4cfaa,[[a*.019,-.057,z],[-a*.015,-.057,z+.01]],.0019)
   }
   m.pop()
  })
 }
 // Три клубные пары. Латки, ручной шов вдоль манжеты и разная потёртость на костяшках.
 const skins=[[0x9e3024,0x611e19,0xc99673],[0xba753c,0x643a23,0xe4b87b],[0x3e4543,0x242823,0x8c8772]];
 for(let i=0;i<skins.length;i++){
  const [leather,cuff,wax]=skins[i];
  for(const s of [-1,1])mitt((s>0?'glove':'left')+(i||''),s,leather,cuff,wax)
 }
 mitt('blueR',1,0x274778,0x253147,0x8594ad,true);mitt('blueL',-1,0x274778,0x253147,0x8594ad,true);
 mitt('redR',1,0x9e3024,0x611e19,0xba7555,true);mitt('redL',-1,0x9e3024,0x611e19,0xba7555,true);
 // Полотно спирально ложится вокруг запястья, идёт через ладонь к костяшкам.
 // Ось z — от запястья к пальцам. Каждый завершённый виток остаётся на кисти.
 for(let i=0;i<5;i++){
  for(let n=1;n<=4;n++)P.mesh('turn'+i+(n<4?'s'+n:''),(m,M)=>{
   const arc=profile=>m.lathe(profile,6*n,-(1+n)*Math.PI/2,-Math.PI/2);
   const c=[0xc9bb9a,0xe7dcbf,0xd3c7af,0xe7d9bb,0xf2e5c7][i];
   const r=[.046,.044,.046,.048,.047][i],z=.001+i*.015;
   m.push().T(0,0,z).RY(i===2?.29:i===3?-.12:0).RX(Math.PI/2).S(1,1,i<2?.92:.806);
   m.set(M.SMOOTH,c);arc([[r-.004,0],[r,.002],[r+.0005,.027],[r-.002,.028]]);
   m.set(M.SMOOTH,0xb6ab91);for(const a of [.003,.005,.026])arc([[r+.0007,a],[r+.0007,a+.0008]]);
   m.pop()
  })
 }
 P.mesh('spool',(m,M)=>{
  m.push().RX(Math.PI/2);
  m.set(M.SMOOTH,0xf3e7cd).lathe([[.012,-.018],[.032,-.018],[.033,-.016],[.033,.017],[.032,.018],[.012,.018]],18);
  m.set(M.WOOD,0x87694b).lathe([[.012,.018],[.012,-.018]],16);
  m.pop();
  m.set(M.SMOOTH,0xe9dbbc).box(-.11,.029,-.014,0,.032,.014)
 });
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
 const rival=P.person({n:'Костя',at:A(0,-3.12),y:Y+.214,dir:180,room:'club',k:'boxing',g:'m',quiet:2,two:['blueR','blueL'],look:{h:'m07',b:'m01',top:0x234f97,bot:0x162c54}});
 const grisha=P.person({n:'Гриша',at:A(-.71,-3.12),y:Y+.214,dir:90,room:'club',k:'boxing',g:'m',quiet:2,two:['redR','redL'],look:{h:'m11',b:'m01',top:0xb53622,bot:0x6d1916}});
 const redPose={},redGloves=grisha.two;
 grisha.ao={box:redPose};
 const bench=(n,x,z,dir,h,b,top)=>P.person({n,at:A(x,z),g:'m',y:Y,sit:.45,room:'club',k:'sit',quiet:2,dir,look:{h,b,top}});
 const fans=[bench('Лёша',-4.48,-2.61,88,'m10','m07',0x584c45),bench('Дима',-4.48,-1.62,65,'m09','m09',0x526653),bench('Яша',4.49,-2.65,268,'m16','m08',0x694634)];
 for(const n of fans)n.sm=.63;
 const home={x:rival.x,z:rival.z},pose={};
 rival.ao={box:pose};
 let release=null,worn=false,running=false,ready=false,hits=0,next=0,hit=-10,applause=-10,score=0,at=0;
 let duel=null,watch=null,bout=null,shade=0;
 const ramp=t=>{const x=Math.min(1,Math.max(0,t));return x*x*(3-2*x)};
 const pulse=(t,up,down)=>ramp(t/up)*ramp((up+down-t)/down);
 function face(n,x,z,yaw){n.x=home.x+x;n.z=home.z+z;n.yaw=n.yaw0=yaw}
 // Опорная стопа остаётся на настиле в мировых координатах. Вторая
 // обгоняет таз в сторону шага и приземляется до переноса веса.
 const steps=new Map();
 function footwork(n,dt){
  const box=n.ao.box,co=Math.cos(n.yaw),si=Math.sin(n.yaw);
  const aim=s=>({x:n.x+s*.157*co+s*.18*si,z:n.z+s*.18*co-s*.157*si});
  let b=steps.get(n);
  if(!b||Math.hypot(n.x-b.x,n.z-b.z)>1.11){
   b={x:n.x,z:n.z,feet:[aim(1),aim(-1)],moving:-1};steps.set(n,b)
  }
  if(b.moving<0){
   const gaps=b.feet.map((p,j)=>{const a=aim(j?-1:1);return Math.hypot(a.x-p.x,a.z-p.z)});
   if(Math.max(...gaps)>.115){
    const j=gaps[0]>gaps[1]?0:1,p=b.feet[j],q=aim(j?-1:1);
    const k=Math.min(2.6,.073/Math.max(.001,dt));
    b.moving=j;b.t=0;b.len=gaps[j]>.27?.128:.174;
    b.from={...p};b.to={x:q.x+(n.x-b.x)*k,z:q.z+(n.z-b.z)*k}
   }
  }
  b.x=n.x;b.z=n.z;
  if(b.moving>=0){
   b.t=Math.min(1,b.t+dt/b.len);
   const p=b.feet[b.moving],u=ramp(b.t);
   p.x=b.from.x+(b.to.x-b.from.x)*u;p.z=b.from.z+(b.to.z-b.from.z)*u;
   if(b.t===1)b.moving=-1
  }
  for(const [j,p] of b.feet.entries()){
   const x=(p.x-n.x)*100,z=(p.z-n.z)*100;
   const lift=b.moving===j?5.8*Math.sin(b.t*Math.PI):0;
   box[j?'rf':'lf']=[co*x-si*z,lift,si*x+co*z]
  }
 }
 function clear(body){
  Object.assign(body,{jab:0,cross:0,slip:0,cover:0,hook:0,duck:0,recoil:0,nod:0,rest:0,lf:null,rf:null})
 }
 function corner(){
  clear(pose);steps.clear();face(rival,0,0,0);
  rival.sm=.32;grisha.two=null;grisha.k='stand';grisha.y=Y;face(grisha,-3.35,-.67,1.21);
  for(const n of fans)n.k='sit'
 }
 // До прихода зрителя пара может начать сама. У ринга разминка не ограничена
 // по времени. С гонга выбор закрыт, опоздавший выбирает на следующий бой.
 const redAttacks=()=>((P.rnd()+P.t*.381966)%1)<.5;
 const nameOf=side=>side==='red'?'Гриша':'Костя';
 function match(pick=null){
  bout={age:0,wait:0,held:!!watch||!!pick,i:0,red:0,blue:0,pick,next:null,late:false,hit:false,left:redAttacks(),phase:'warm',cheer:-9};
  grisha.k='boxing';grisha.two=redGloves;grisha.y=Y+.214;
  clear(redPose);clear(pose);steps.clear()
 }
 function gong(b){
  b.phase='live';b.age=0;b.i=1;b.hit=false;b.left=redAttacks();
  if(watch)P.snd.bell();
  seats()
 }
 function seats(){
  if(!watch)return;
  const b=bout,won=b.red>b.blue?'red':'blue';
  let hint=b.pick?'Прогноз записан · '+nameOf(b.pick):'На кого поставить фантик?';
  if(b.phase==='done')hint=nameOf(won)+' выиграл'+(b.pick?won===b.pick?' · Угадали!':' · Не угадали':'');
  if(b.phase==='live')hint=b.pick?'Фантик на '+(b.pick==='blue'?'Костю':'Гришу'):'';
  const next=b.phase==='live'&&b.late;
  if(next)hint=b.next?'Следующий бой · записано за '+(b.next==='red'?'Гришу':'Костю'):'Прогноз на следующий бой';
  watch.seats(b.i,b.red,b.blue,b.pick,hint,b.phase,!!P.store.get('fan',false),next,b.next)
 }
 function spectate(){
  if(watch||worn||duel||!P.spar)return;
  if(!bout)match();
  watch=P.spar({watch:true,at:A(0,-.35),y:Y+.214,dir:0,pit:-.218,input:command});
  if(!watch)return;
  bout.held=true;
  if(bout.phase==='live')bout.late=true;
  const panel=watch;
  function command(cmd){
   if(!panel||watch!==panel)return;
   const b=bout;
   if(cmd==='quit'||cmd==='wrap'){
    panel.close();watch=null;
    if(cmd==='wrap')putOn();
    return
   }
   if(b.phase==='warm'){
    if(cmd==='red'||cmd==='blue'){
     b.pick=b.pick===cmd?null:cmd;
     P.snd.noise(.068,{f:1930,v:.045});seats()
    }else if(cmd==='gong'){
     gong(b)
    }
   }else if(b.phase==='live'&&b.late&&(cmd==='red'||cmd==='blue')){
    b.next=cmd===b.next?null:cmd;
    P.snd.noise(.068,{f:1930,v:.045});seats()
   }else if(b.phase==='done'&&cmd==='again'){match(b.next);seats()}
   else if(b.phase==='live'&&cmd==='cheer'&&P.t-b.cheer>1.8){
    b.cheer=P.t;P.snd.clap()
   }
  }
  watch?.view(-.49,0,0,0,-.263);seats()
 }
 // Меняются дистанция и линия боя. Уход под переднюю руку, шаг внутрь,
 // короткий ответ в перчатку, отшаг. Очко ровно в момент контакта.
 function ringside(dt){
  if(!bout)match();
  const b=bout;
  if(!watch&&!b.held&&b.phase==='warm'&&(b.wait+=Math.min(.1,dt))>=5)gong(b);
  const t=b.age+=Math.min(.1,dt),warm=b.phase==='warm',end=b.phase==='done';
  const d=warm?2.54:[0,2.51,2.12,2.68,2.3,2.16,2.55,2.39][b.i],u=t/d;
  if(watch)watch.view(-.49+.32*Math.sin(P.t*.9),.29+.09*Math.sin(P.t*1.1),0,-.068*Math.sin(P.t*.9),-.263);
  if(end){
   const salute=pulse(t-.18,.49,.93),nod=pulse(t-1.24,.34,.54);
   for(const side of [-1,1]){
    const n=side<0?grisha:rival,o=n.ao.box;
    Object.assign(o,{jab:.66*salute,cross:0,duck:0,slip:0,recoil:0,hook:0,nod,rest:ramp(t-1),cover:0});
    face(n,-.49+side*(.8-.103*salute+.22*ramp((t-1.2)/.71)),-.15,-side*Math.PI/2);
    footwork(n,dt)
   }
   if(t>2.65)for(const n of fans)n.k='sit';
   if(!watch&&t>4)match(b.next);
   return
  }
  const flurry=(b.i%3===0),jab=pulse(u-.11,.082,.122),hit=pulse(u-.466,.12,.17);
  const reply=flurry?pulse(u-.72,.068,.094):0,roll=pulse(u-.113,.114,.19);
  const back=pulse(u-.586,.069,.17),load=pulse(u-.27,.166,.14);
  const arc=Math.sin(2.9*P.t*.64),a=.57*arc,center=-.49+.235*Math.sin(2.4*P.t);
  for(const side of [-1,1]){
   const n=side<0?grisha:rival,p=n.ao.box,attacks=(side<0)===b.left;
   const reach=attacks?hit:jab,step=attacks?.34*hit+.12*reply-.115*load:.225*jab-.01*back;
   const l=.824+.058*Math.sin(4.2*P.t)-step;
   face(n,center+side*l*Math.cos(a),-.25+.30*Math.sin(P.t*1.66)-side*l*Math.sin(a),a-side*Math.PI/2);
   p.jab=attacks?(b.i%2?reach:0):reach;
   p.cross=attacks?(b.i%2?reply:reach):0;p.hook=attacks&&b.i%3===2?hit:reply;
   p.cover=attacks?.08+load*.44:.82*hit+.68*reply;
   p.duck=attacks?roll*.97:load*.26+.39*reply;
   p.slip=attacks?side*(1.17*roll-.68*hit+.49*load):side*(.82*back-.52*jab);
   p.recoil=attacks?0:back;n.sm=.14;footwork(n,dt)
  }
  if(!b.hit&&u>=.586){
   b.hit=true;
   if(!warm){b[b.left?'red':'blue']++;seats()}
   if(watch)sound(false);else P.snd.noise(.085,{f:315,v:.025})
  }
  for(const [i,n] of fans.entries())n.k=P.t-b.cheer<1.12||b.hit&&i===(b.left?1:2)?'sitclap':'sit';
  if(u>=1){
   b.age=0;b.hit=false;
   if(b.i===7){
    b.phase='done';grisha.sm=rival.sm=.88;
    for(const n of fans)n.k='sitclap';
    if(watch){P.snd.bell();P.snd.clap()}
    if(b.pick===(b.red>b.blue?'red':'blue')&&!P.store.get('fan',false))P.store.set('fan',true)
   }else{if(!warm)b.i++;b.left=redAttacks()}
   seats()
  }
 }
 function stopGloves(){
  release?.();release=null;worn=false;
  for(const q of pair)q.on=true
 }
 function stop(){
  const old=duel;duel=null;
  watch?.close();watch=null;bout=null;
  old?.panel.close();
  ready=running=signal.on=false;stopGloves();
  coach.k='stand';second.k='sitread';applause=-10;
  corner()
 }
 function putOn(){
  if(worn)return;
  wear();coach.k='wave';
  if(!P.spar){P.look(bag,Y+1.47);P.toast('Пять ударов по груше','Бейте, когда загорится полоса');return}
  fight()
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
 // Новичок проходит весь ритуал. На реванш выходим в тех же перчатках.
 const rounds=5;
 function fight(again=false){
  if(!worn||P.hand!==glove||duel||running||!P.spar)return;
  const d={i:1,you:0,other:0,age:0,clock:0,last:-2,threw:-2,blocked:false,arms:{pair:shade},side:'right'};
  d.panel=P.spar({at:A(0,-1.78),y:Y+.214,dir:0,pit:-.125,arms:d.arms,input:cmd=>input(d,cmd)});
  if(!d.panel){stopGloves();return}
  duel=d;bout=null;coach.k='watch';second.k='sit';corner();
  if(again){bell(d);return}
  d.phase='wrap';d.arms.wrap=0;
  d.panel.view(-1.26,5.89,-.214,0,-.39);
  d.panel.prep('wrap','У тренера','Бинтуем руки','Спарринг — только по желанию.')
 }
 function bell(d){
  pose.nod=0;d.clock=0;d.arms.touch=d.arms.low=d.arms.stride=0;d.panel.view(0,0,0,0,-.125);
  stage(d,'ready',1.65,'Блок или уклон. Затем удар');P.snd.bell()
 }
 function choose(d){
  d.age=0;d.phase='pick';delete d.arms.wrap;d.arms.inspect=1;
  d.panel.prep('pick','У тренера','Примерить пару','',shade)
 }
 function route(d,cmd){
  if(d.phase==='pick'){
   if(['pair0','pair1','pair2'].includes(cmd)){
    shade=d.arms.pair=Number(cmd.slice(-1));choose(d);
    P.snd.noise(.135,{f:541,v:.047});return
   }
   if(cmd==='bag'){
    d.panel.close();duel=null;start();return
   }
   if(cmd!=='ring')return;
   d.phase='walk';d.age=0;d.arms.inspect=0;
   d.panel.prep('walk','Спарринг','Костя','Пять обменов. Бьём вполсилы.')
  }else if(d.phase==='salute'&&cmd==='bump'){
   d.phase='touch';d.age=0;
   d.panel.prep('touch','Спарринг','Костя','')
  }
 }
 function ceremony(d){
  const t=d.age,b=d.arms;
  switch(d.phase){
   case 'wrap':{
    b.wrap=t;
    const turn=Math.floor(t/.436);
    if(turn!==d.turn&&turn<11){P.snd.noise(.243,{f:1400,v:.024});d.turn=turn}
    if(t>=5.06)choose(d);
    return
   }
   case 'pick':b.inspectTime=t;return;
   case 'walk':{
    // Первый шаг у свободного пролёта канатов, дальше налево к центру.
    const a=ramp(t/2.26),step=ramp((t-.36)/.39),inward=ramp((t-.82)/1.44);
    const x=1.94*(1-inward),dz=2.76*(1-a);
    const beat=Math.floor(t/.505);
    if(d.step!==beat){P.snd.noise(.135,{v:.047,f:198});d.step=beat}
    b.low=.9-.64*inward;
    d.panel.view(x,dz,-.214*(1-step)+.017*Math.sin(t*12),-Math.atan2(x,1.34+dz),-.125-.085*(1-inward));
    if(t<2.26)return;
    d.phase='salute';d.age=0;rival.sm=.77;
    d.panel.prep('salute','Спарринг','Костя','Поздороваемся?');
    return
   }
   case 'salute':
    pose.cross=.46*ramp(t/.54);b.low=.26;return;
   case 'touch':case 'respect':{
    const end=d.phase==='respect',u=t-(end?.32:0);
    const tap=ramp(u/.5)*ramp((1.42-u)/.48),dip=pulse(u-1.11,.34,.47);
    b.touch=tap;pose.nod=dip;b.low=.26*(1-tap)+(end?.82*dip:0);
    pose.cross=(end?0:.46)*(1-ramp(u/.5))+.57*tap;
    pose.jab=pose.slip=0;pose.cover=-.29*dip;
    rival.sm=.84;face(rival,0,.019*tap,0);
    d.panel.view(0,0,0,0,-.125-.104*dip);
    if(u>=.49&&!d.met){
     d.met=true;P.snd.noise(.087,{v:.064,f:478});P.snd.tone(116,.085,{v:.047,f2:72});rival.nod=P.t
    }
    if(u<1.96)return;
    if(end)finish(d);else bell(d);return
   }
  }
 }
 function show(d,hint,light){d.panel.show(d.i,rounds,d.you,d.other,hint,light)}
 function stage(d,name,length,hint,light){
  d.phase=name;d.age=0;d.length=length;show(d,hint,light)
 }
 function input(d,cmd){
  if(duel!==d||!worn||P.hand!==glove)return;
  if(cmd==='quit'){stop();P.toast('Тренировка окончена','Выход за спиной');return}
  if(!['wind','answer'].includes(d.phase)){route(d,cmd);return}
  if(d.clock-d.last<.42||d.pending||d.scored)return;
  if(cmd==='guard'||cmd==='slip'){
   if(d.blocked||d.phase!=='wind')return;
   d.blocked=true;d.evade=cmd==='slip';d.last=d.clock;show(d,d.evade?'Уклон':'Блок поставлен');return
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
   ['Ещё раунд',()=>{if(!worn&&!watch){wear();fight(true)}}],['Остаться в зале'],['Выйти из клуба',exit]
  ])
 }
 function wear(){
  release=P.borrow('glove','Боксёрские перчатки','Вернуть',stop);worn=true;
  for(const q of pair)q.on=false
 }
 function exchange(d,dt){
  // Не засчитываем удары во время загрузки или возвращения из фона.
  const step=Math.min(dt,.1);d.age+=step;d.clock+=step;
  if(!d.length){ceremony(d);return}
  const u=d.age/d.length;
  if(d.pending&&d.clock-d.threw>=.215){
   d.pending=false;d.scored=true;d.recoil=d.clock;d.you++;sound(false);show(d,'Попадание! +1')
  }
  if(u>=1&&!d.pending){
   switch(d.phase){
    case 'ready':case 'reset':
     d.blocked=d.scored=d.evade=false;d.right=P.rnd()<.48;
     stage(d,'wind',1.08+P.rnd()*.41,d.right?'Костя бьёт правой. Блок!':'Костя бьёт левой. Блок!','guard');break;
    case 'wind':
     d.impact=d.clock;if(d.evade)P.snd.noise(.17,{v:.047,f:1084});else sound(d.blocked);
     if(!d.blocked)d.other++;
     stage(d,'contact',.41,d.evade?'Мимо!':d.blocked?'Удар в блок':'Очко Косте');break;
    case 'contact':
     stage(d,'answer',d.blocked?1.39:1.04,'Открылся! Ваш удар','strike');break;
    case 'answer':
     if(d.i===rounds){P.snd.bell();stage(d,'end',1.05,'Гонг!');break}
     d.i++;stage(d,'reset',.69+P.rnd()*.37,'Следующий обмен');break;
    case 'end':
     d.phase='respect';d.age=d.length=0;d.met=false;corner();
     d.panel.prep('respect','Раунд окончен','Спасибо за бой','');return
   }
  }
  const clock=d.clock,a=d.age,v=a/d.length,wind=d.phase==='wind',impact=clock-(d.impact??-2);
  const reach=wind?ramp((a-d.length+.342)/.342):ramp(1-impact/.42);
  const load=wind?ramp(v*2.7)*(1-reach):0;
  const open=d.phase==='answer'?ramp(a/.28)*ramp((d.length-a)/.32):0;
  const back=pulse(clock-(d.recoil??-2),.194,.47),parry=pulse(clock-(d.parry??-2),.14,.37);
  const direction=d.right?1:-1,defend=d.blocked?(wind?ramp((clock-d.last)/.16):ramp(1-impact/.46)):0;
  const thrust=pulse(clock-d.threw,.22,.33),weave=wind?pulse(v,.34,.34):0;
  pose.jab=d.right?0:reach-.145*load;pose.cross=d.right?reach-.128*load:0;
  pose.hook=d.i%3===0?reach:0;pose.duck=weave*.93+parry*.47;
  pose.cover=Math.max(parry,wind?.26:0)-open*.59;
  pose.slip=direction*(.88*load-.74*reach+.94*back-.47*weave)-.35*Math.sin(3.84*clock);
  pose.recoil=back;
  // Отступление после гонга открывает полный рост. К моменту атаки оба
  // снова на дистанции удара. Камера слегка следует за переносом веса.
  const space=ramp(clock/.93)*(d.phase==='end'?1-ramp(v):1);
  const reset=d.phase==='reset'?pulse(v,.48,.52):0;
  const near=Math.max(reach,open,thrust,parry);
  const x=space*((.49*Math.sin(clock*2.33)+direction*.18*weave)*(1-near)+direction*(.123*reach+.26*back));
  const z=space*(-.78+.115*Math.sin(clock*4.2)-.18*reset+.995*near-.42*back);
  face(rival,x,z,Math.atan2(-x,1.34-z));footwork(rival,step);
  const dodge=d.evade?-direction*defend:0;
  const stride=space*Math.sin(clock*5.31),bump=pulse(impact,.083,.32)*(d.blocked?.38:1);
  d.panel.view(.046*stride+.315*dodge,.13*space-.18*thrust+.115*bump,-.025*Math.abs(stride)-.092*Math.abs(dodge),.105*x-.076*dodge,-.125-.148*space*(1-near)+.029*bump);
  d.arms.stride=stride;d.arms.guard=d.evade?0:defend;
  d.arms.left=d.side==='left'?thrust:0;d.arms.right=d.side==='right'?thrust:0
 }
 const free=()=>!duel&&!running;
 P.spot(A(-1.16,2.81),2.57,P.spar?'К рингу · бой и прогноз':'Взять перчатки',P.spar?spectate:putOn,{when:()=>!worn&&!watch,pr:2.6,y:Y});
 if(P.spar)P.spot(A(.16,.18),3.7,'Смотреть бой',spectate,{when:()=>!worn&&!watch,pr:1.9,y:Y});
 P.spot(bag,2.95,()=>!running?'Начать раунд':ready?'Удар по груше · '+(hits+1)+'/5':'Ждите гонга',()=>{
  if(duel||!worn)return;
  if(running)strike();else start()
 },{when:()=>worn&&!duel&&(running||P.t-hit>=.48),pr:3,y:Y});
 P.spot(A(-2.26,3.6),2.45,'Вернуть перчатки',stop,{when:()=>worn&&free(),y:Y});
 P.spot(A(0,5.87),2.85,'Выйти на Васильевский',exit,{when:()=>!duel&&!watch,pr:.2,y:Y});
 P.frame((dt,t)=>{
  if(worn&&(P.hand!==glove||(!duel&&!P.open&&Math.hypot(P.me.x-X,P.me.z-bag[1])>3.1)))stop();
  if(duel){exchange(duel,dt);duel?.panel.ringside();return}
  if(P.spar&&!worn){ringside(dt);watch?.ringside()}
  if(running&&!ready&&t>=next){ready=signal.on=true;at=t;P.snd.bell()}
  const u=t-hit;
  pear.rx=signal.rx=u<3?.265*Math.sin(5.2*u)*Math.exp(-1.72*u):0;
  if(t-applause>2.65&&coach.k==='clap'){coach.k='stand';second.k='sitread'}
 });
 P.on('enter',()=>{stop();hit=-10;pear.rx=signal.rx=0});P.on('leave',stop)
}
