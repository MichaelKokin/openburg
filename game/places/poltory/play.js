// Кто живёт в «полутора комнатах» и что здесь можно сделать.
// Дух молчит: ни одного слова от его имени, только табачный дым, «мяу» и царапанье. Остальные люди выдуманы.
import {Y,abajur,zerk,vZerk,kot,derkot,shkaf} from './build.js';
import {chel} from './pics.js';
const {sin,cos,PI,abs,min,max,hypot,atan2,exp,floor}=Math,ang=d=>((d%360)+540)%360-180,mix=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>min(b,max(a,x));
export default function play(P){
 const mk=n=>{const q=P.marks[n];return q?{x:q.at[0],z:q.at[1],y:q.y,dir:q.dir}:{x:0,z:0,y:0,dir:0}},rect=n=>{const q=P.marks['pic.'+n];return q?[q.at[0],q.at[1],q.y,q.dir]:[0,0,.001,.001]};
 const to=(a,b)=>atan2(b[0]-a[0],-(b[1]-a[1]))*180/PI;                    // куда по компасу от a к b
 const L=(n,o)=>P.person({n,y:Y,...o});

 // ── люди ──
 L('Нина Аркадьевна',{at:[78.46,21.44],dir:296,sit:.47,k:'sittalk',g:'f',look:{h:'f02',b:'f04',top:0x54606a,glasses:1},say:[
  ['Здравствуйте. Пальто можно не снимать, у нас прохладно.',[
   ['А где мебель?',['Мебель в Фонтанном доме. Тут стены.',[['И всё?','Стены хорошие. Там под обоями газеты, я их читаю, когда народу нет.'],['А полторы комнаты где?','Через шкаф. Я серьёзно. Идёте туда, до стены из досок, слева шкаф. Пальто раздвиньте.']]]],
   ['Как пройти дальше?',['Через кресла, до стены из досок. Слева шкаф, вам в шкаф.',[['В шкаф?','У него половина тоже начиналась за шкафом. Заднюю стенку он снял, получилась дверь.'],['Понятно','Это пока.']]]],
   ['Я просто посижу','Сидите. Сегодня тихо.']]],
  ['Ну как, прошли?',[['Через шкаф','Вот. А все ищут коридор.'],['Там накурено','Не накурено. У нас никто не курит, я слежу.'],['Ещё нет','Слева, у досок. Не бойтесь, он крепкий.']]]]});
 L('Гена',{quiet:1,at:[76.02,15.47],dir:118,sit:.42,k:'sitread',hold:'book4',g:'m',look:{h:'m03',b:'m02',top:0x47563f},say:
  ['Вы радио не трогали?',[
   ['Какое радио?','Вон, на столе у окна. Ручка справа. Только потихоньку, тут читают.'],
   ['Нет','Значит, само. Бывает.'],
   ['А что читаете?',['Не знаю. Обложки нет.',[['Интересно?','Второй час сижу.'],['Ну ладно','Ага.']]]]]]});
 L('Лёша',{quiet:1,at:[73.25,.55],dir:318,k:'talk',g:'m',look:{h:'m02',b:'m13'},say:
  ['Вы тоже думали, что тут будет мебель?',[
   ['Да','И я. А тут пусто. Постоял минут десять и перестал ждать.'],
   ['Мне сказали, что пусто',['Кто сказал?',[['Подруга','Моя сказала: сходи в музей. И всё.'],['В интернете пишут','Там фотографии. На них не пахнет.']]]],
   ['Чем тут пахнет?','Табаком. Я спросил у смотрительницы, она говорит, никто не курит.']]]});
 L('Катя',{quiet:1,at:[69.55,.55],dir:350,k:'read',hold:'book2',g:'f',look:{h:'f08',b:'f07',top:0x6e2f2c},say:[
  ['Тише. У балкона кто-то стоит.',[
   ['Где?','Да вот же, спиной. Близко не подходите, он этого не любит.'],
   ['Там никого','Ну и хорошо. Значит, только я вижу.'],
   ['И что он делает?',['Курит. Смотрит на улицу.',[['И всё?','Если повернуться к нему спиной и постоять, он мяукает. Я проверяла.'],['Давно?','Я третий раз прихожу. Он всегда там.']]]]]],
  ['Мяукнул?',[['Да','Я же говорила.'],['Нет','Вы, наверное, оглядывались. Надо просто постоять.']]]]});
 P.person({n:'Сосед',at:[84.75,20.6],dir:60,k:'smoke',hold:'cig',g:'m',look:{h:'m05',b:'m17'},say:
  ['Вам в музей? Второй этаж.',[
   ['А вы там были?','Я тут живу. У меня своих полторы.'],
   ['Долго там?','Жена зашла на десять минут. Вот стою.'],
   ['Спасибо','Кота на балкон не выпускайте. Он сам выйдет.']]]});
 P.walkers(7);

 // ── Дух: у балконной двери, спиной к нам ──
 const OK=[[69.70,-3.80,4,'bol'],[67.10,-3.62,4,'bol'],[72.48,-4.02,4,'pol']];
 const D=P.ghost({at:[OK[0][0],OK[0][1]],y:Y,dir:OK[0][2],g:'m',k:'smoke',hold:'cig',a:.52,smoke:.8,ph:3,look:{h:'m06',b:'m07',top:0x23262e,ta:.55,bot:0x24262b,hair:0x59422e,glasses:0,stub:0,sh:[.30,.40,-.35,.25],vo:[.5,0,0]}}),MX=D.x-OK[0][0];
 const du={s:'okno',t:0,i:0,x:OK[0][0],z:OK[0][1],dir:OK[0][2],sp:0,cd:0};
 const stat=(s,o={})=>{Object.assign(du,{s,t:0},o)},pos=(x,z,dir,r)=>{Object.assign(du,{x,z,dir});D.x=MX+x;D.z=z;D.yaw=D.yaw0=P.ry(dir);D.mr=r??D.mr;D.amb=null},pov=(d,dt)=>{const a=ang(d-du.dir);du.dir+=a*min(1,dt*2.6);D.yaw=D.yaw0=P.ry(du.dir)};
 const li=c=>[c>>16&255,c>>8&255,c&255].map(v=>(v/255)**2.2),tsv=(n,d)=>{n.q={...n.q,top:[...li(d?0x2a2e38:0x8b94a4),d?.55:.62],bot:[...li(d?0x24262b:0x6d7582),.8],hr:[...li(d?0x59422e:0x6b5646),.8]};n.q0=n.q};
 let px=0,pz=0,md=-1;const GA=()=>P.mode===3?.80:.66,G0=.004,GF=()=>P.mode===3?1.2:1.7;                    // против дневного окна он тает, поэтому гуще; ноль нельзя: пропадёт и дым
 P.frame((dt,t)=>{const me=P.me,R=me.room==='bol'||me.room==='pol',d=hypot(me.x-du.x,me.z-du.z),W=OK[du.i],v=hypot(me.x-px,me.z-pz)/max(dt,.001);px=me.x;pz=me.z;du.t+=dt;du.cd-=dt;if(md!==P.mode){md=P.mode;tsv(D,md===3);tsv(DM,md>2)}D.hold=D.gh>.2?'cig':null;
  if(du.s==='okno'||du.s==='smot'){D.gh=min(GA(),D.gh+dt*.5);D.fume=GF();
   if(R&&d<.95){stat('taet');P.snd.noise(1.1,{f:900,f2:300,q:.5,v:.05,a:.3});return}
   if(du.s==='okno'){pov(W[2],dt);if(R&&d<2)stat('smot')}else{pov(to([du.x,du.z],[me.x,me.z]),dt);if(!R||d>3)stat('okno')}
   // постоять к нему спиной: ждёт пять секунд и царапает по плечу
   if(R&&d>1.1&&d<6.5&&!P.talking&&du.cd<0&&v<.25&&abs(ang(to([me.x,me.z],[du.x,du.z])-me.dir))>112)du.sp+=dt;else du.sp=max(0,du.sp-dt*3);
   if(du.sp>4.6){du.sp=0;const a=me.dir*PI/180;pos(me.x-sin(a)*.8,me.z+cos(a)*.8,me.dir,me.room);D.gh=G0;D.fume=1.5;stat('spina',{cd:45});for(const k of[0,.13,.27])P.snd.noise(.08,{f:3100-k*2600,q:3.5,v:.16,dl:k});P.after(.75,()=>{P.snd.meow();P.toast('Мяу','По плечу царапнули. Сзади только дым');P.stamp('spina','Постоять спиной к Духу')})}}
  else if(du.s==='taet'){const u=cl(du.t/1.3);D.gh=G0+GA()*(1-u);D.fume=u<.5?GF()+u*1.4:(GF()+.7)*(1-cl((du.t-.65)/1.6));if(du.t>2.3){let b=0,bd=-1;OK.forEach((q,i)=>{const e=hypot(q[0]-me.x,q[1]-me.z);if(i!==du.i&&e>bd){bd=e;b=i}});du.i=b;pos(...OK[b]);stat('sbor')}}
  else if(du.s==='sbor'){const u=cl(du.t/2.4);D.gh=G0+GA()*u*u;D.fume=GF()+.7*(1-u);if(u>=1)stat('okno')}
  else if(du.s==='spina'){D.gh=G0;D.fume=1.5*(1-cl((du.t-1.6)/2.4));if(du.t>4.2){pos(...OK[du.i]);stat('sbor')}}});

 // ── 1. Лаз и рыжий Оська ──
 const LZ=mk('laz'),la=LZ.dir*PI/180,ins=(k,s=0)=>[LZ.x+sin(la)*k+cos(la)*s,LZ.z-cos(la)*k+sin(la)*s];
 P.mesh('fan',(m,M)=>{m.set(M.SMOOTH,0xb79f78);m.rbox(-.15,.045,-.006,.15,.345,.006,.004,.5);m.set(M.METAL,0x6b6a66);for(const s of[-1,1])for(const y of[.075,.315])m.sphere(s*.125,y,.007,.005,6)});
 for(const k of[0,1,2])P.mesh('oska'+k,(m,M)=>kot(m,M,k));
 const f0=ins(.052),FN=P.prop('fan',f0[0],LZ.y,f0[1],{dir:LZ.dir,floor:Y,room:'bol'}),OS=[0,1,2].map(k=>P.prop('oska'+k,70.55,Y,-2.7,{floor:Y,room:'bol',on:false}));
 const put=[[71.0,-2.1],[70.1,-3.35],ins(.75),ins(.25),ins(-.30),ins(-.62,.10),[69.02,-6.22]],os={s:0,k:0,u:0,x:0,z:0};
 P.spot(ins(.95),1.35,'Вынуть фанерку внизу двери',()=>{os.s=1;os.t=P.t;P.snd.noise(.22,{f:700,f2:300,q:1.2,v:.22});P.snd.tone(170,.14,{v:.06,dl:.2,type:'triangle'});P.act('hold',1.2);const q=ins(.10,.42);Object.assign(FN,{x:q[0],z:q[1],rx:-.16});P.toast('Лаз','Дырка для кота. Он ходил на балкон, когда хотел');P.after(1.2,()=>{P.snd.meow();os.s=2;[os.x,os.z]=put[0]})},{y:Y,when:()=>os.s===0,pr:.5});
 P.frame((dt,t)=>{if(os.s!==2)return;const q=put[os.k+1],a=[os.x,os.z],d=hypot(q[0]-a[0],q[1]-a[1]),v=.85*dt,lz=hypot(LZ.x-a[0],LZ.z-a[1]);if(d<=v){os.k++;if(os.k>=put.length-1){os.s=3;for(const o of OS)o.on=false;Object.assign(OS[0],{x:q[0],y:Y+.02,z:q[1],dir:86,on:true});P.snd.meow();return}}else{os.x+=(q[0]-a[0])/d*v;os.z+=(q[1]-a[1])/d*v}
  const k=1+(floor(t*5.5)&1),dir=to(a,q);for(const i of[1,2])Object.assign(OS[i],{on:i===k,x:os.x,z:os.z,dir,s:lz<.5?.74:1,y:Y+(lz<.35?.085:abs(sin(t*17))*.006)})});
 P.spot([69.02,-6.22],1.7,'Погладить Оську',()=>{P.snd.meow();for(let i=0;i<9;i++)P.snd.noise(.16,{f:110,q:2,v:.16,dl:.5+i*.21});P.toast('Оська','Рыжий. Мурчит и смотрит на собор');P.stamp('oska','Погладить Оську')},{y:Y,any:1,when:()=>os.s===3,pr:.4});

 // ── 2. Шкаф между двумя квартирами ──
 const shurs=()=>{for(let i=0;i<4;i++)P.snd.noise(.22,{f:1500+i*220,f2:700,q:.7,v:.09,a:.05,dl:i*.13})};
 P.spot([75.62,6.72],1.15,'Раздвинуть пальто',()=>{shurs();P.act('hold',1);P.move(75.62,4.75,Y,2)},{y:Y,pr:.3});
 P.spot([75.62,4.85],.9,'Обратно сквозь шкаф',()=>{shurs();P.move(75.62,6.95,Y,150)},{y:Y,pr:-.2});
 P.mesh('shkaf',(m,M)=>shkaf(m,M));const SH=P.prop('shkaf',74.36,Y,-2.70,{dir:274,floor:Y,room:'pol',on:false});let bila=null,pr=0,nz=0;
 P.frame((dt,t)=>{const me=P.me;if(me.room!==bila){if(bila==='mus'&&me.room==='arh'){shurs();P.toast('Вы прошли сквозь шкаф','Там были книги и кирпич. Тут коммуналка');P.stamp('shkaf','Пройти сквозь шкаф');pr=1}if(me.room)bila=me.room}
  if(pr===1&&me.room==='pol'&&hypot(me.x-74.6,me.z+2.7)<2.3&&abs(ang(to([me.x,me.z],[74.6,-2.7])-me.dir))<55){pr=2;nz=t;P.snd.noise(.5,{f:420,f2:160,q:2,v:.12,a:.1})}
  SH.on=pr===2&&t-nz<2.2&&!(t-nz>1.5&&floor(t*14)&1);if(pr===2&&t-nz>2.3){pr=3;P.toast('Показалось','Был шкаф, и нет шкафа')}});

 // ── 3. Зеркала: в шестой рамке кто-то курит ──
 const den=()=>P.mode>2;                                                              // за окнами светло только днём и вечером
 for(const[n,s]of[['zer1',-1],['zer2',1]])for(const d of[0,1])P.mesh(n+d,(m,M)=>zerk(m,M,79.95,s,d));
 const ZR=[['zer1',6.0+2,'mus'],['zer2',29.35-2,'bib']].map(([n,z,r])=>[0,1].map(d=>P.prop(n+d,79.95,Y+1,z,{dir:180,floor:Y,room:r,on:false}))),KIRP=new Set(['mus','gos','kr','bib','lek']);
 const sv=vZerk(79.92,0,34.3,6.0,-1),SM=P.person({at:[sv.x,sv.z],y:Y+sv.y,dir:176,k:'smoke',hold:'cig',g:'m',room:'mus',quiet:2,sc:sv.k,look:{h:'m06',b:'m07',top:0x23262d,bot:0x23262d,hair:0x3a2c22,glasses:0,stub:0}});let zt=0,zs=-99,zc=0;
 P.frame((dt,t)=>{const me=P.me,k=KIRP.has(me.room),d=den();for(const Z of ZR){Z[0].on=k&&!d;Z[1].on=k&&d}
  const vid=(me.room==='mus'||me.room==='gos')&&abs(me.x-79.95)<1&&abs(ang(me.dir))<24&&me.z>6.9;zt=vid?zt+dt:0;if(zt>2.2&&t>zc){zs=t;zc=t+40;P.after(1.6,()=>{P.toast('Шестая рамка','Там кто-то курит. Вас в зеркале нет');P.stamp('ramka','Шестая рамка')})}if(!vid)zs=-99;if(!(t-zs<7&&k))SM.hid=true});

 // ── 5. Два деревянных кота ──
 for(const k of[0,1,2,3])P.mesh('derk'+k,(m,M)=>derkot(m,M,k));
 const naid=new Set();[['kot1',0,'Погладить светлого кота','Светлый кот','Деревянный. Потянулся',[76.0,27.6]],['kot2',2,'Погладить тёмного кота','Тёмный кот','Деревянный. Открыл один глаз',[77.1,28.35]]].forEach(([n,v,t,a,b,at])=>{const q=mk(n),A=[0,1].map(i=>P.prop('derk'+(v+i),q.x,q.y,q.z,{dir:v?200:90,floor:Y,room:'bib',on:!i}));
  P.spot(at,1.25,t,()=>{A[0].on=false;A[1].on=true;P.after(2.6,()=>{A[0].on=true;A[1].on=false});P.snd.tone(410,.09,{v:.08,type:'triangle'});P.snd.tone(330,.12,{v:.06,dl:.12,type:'triangle'});P.toast(a,b);naid.add(n);if(naid.size===2)P.after(3.2,()=>{P.stamp('koty','Два деревянных кота');P.toast('Нашли обоих','Третий живёт у балкона')})},{y:Y,pr:.4})});

 // ── 6. Абажур качается на шнурах, как маятник: точка подвеса — потолок ──
 P.mesh('abaj0',(m,M)=>abajur(m,M,rect('abaj'),0));P.mesh('abaj1',(m,M)=>abajur(m,M,rect('abaj'),1));
 // тени от сценок на ткани: рисунок сначала раскладывается по клеткам, чтобы прозрачное нигде не легло дважды
 const TE=[chel(0,-.85,1.7,{d:1,a:[.42,1.02,.24,.98]}),[...chel(-.30,-.85,1.62,{d:1}),...chel(.34,-.85,1.55,{f:1,d:-1})],[...chel(0,-.85,1.62,{f:1,d:1,a:[.34,1.42,.22,1.12]}),['l',.33,.38,.33,1.02,.03],['l',-.02,.86,.68,.86,.10],['l',.12,.95,.54,.95,.10]],[['o',0,-.45,.36,.20],['o',.33,-.18,.17,.15],['l',.24,-.05,.27,.10,.08],['l',.40,-.05,.42,.10,.08],['l',-.20,-.55,-.20,-.85,.08],['l',-.08,-.55,-.08,-.85,.08],['l',.16,-.55,.16,-.85,.08],['l',.27,-.55,.27,-.85,.08],['l',-.34,-.40,-.52,.05,.07],['l',-.52,.05,-.44,.34,.06]],[...chel(-.12,-.85,1.66,{d:1,a:[.62,1.12,.30,1.12]}),['l',.42,.27,.80,.33,.05],['o',.84,.34,.06,.13]]];
 TE.forEach((L,i)=>P.mesh('sil'+i,(m,M)=>{const n=90,h=2/n,w=.022;m.glass=true;m.set(M.GLASS,0x050302,1);const est=(x,y)=>L.some(q=>{const[k,a,b,c,d,e]=q;if(k==='o')return((x-a)/c)**2+((y-b)/d)**2<1;const l=(c-a)**2+(d-b)**2,t=max(0,min(1,((x-a)*(c-a)+(y-b)*(d-b))/l));return hypot(x-a-(c-a)*t,y-b-(d-b)*t)<e/2});for(let j=0;j<n;j++){const y=-.9+j*h;let s=null;for(let x=-1;x<=1.001;x+=w){const e=est(x,y+h/2);if(e&&s===null)s=x;if(!e&&s!==null){for(const z of[0,.006]){const q=m.n;m.v(s,y,z,0,0,1,0,0);m.v(x,y,z,0,0,1,0,0);m.v(x,y+h,z,0,0,1,0,0);m.v(s,y+h,z,0,0,1,0,0);m.tri(q,q+1,q+2);m.tri(q,q+2,q+3)}s=null}}}m.glass=false}));
 const AB=[68.24,-2.42],a0=P.prop('abaj0',AB[0],Y,AB[1],{floor:Y,room:'bol'}),a1=P.prop('abaj1',AB[0],Y,AB[1],{floor:Y,room:'bol',on:false}),TN=[0,1,2,3,4,1,3,0].map(i=>P.prop('sil'+i,AB[0],Y+1.7,AB[1],{floor:Y,room:'bol',on:false})),ab={on:0,t:-99,a:.004,p:0};
 // по каким стенам ходят тени: южная и западная, без двери, ниш и окон
 const ST=[[[71.23,1.81],[65.97,2.2]],[[65.97,2.2],[65.49,-4.04]]];
 P.spot(AB,2.3,()=>ab.on?'Погасить абажур':'Зажечь абажур',()=>{ab.on=1-ab.on;ab.t=P.t;ab.a=.055;ab.p=P.t;a0.on=!ab.on;a1.on=!!ab.on;P.snd.tone(2100,.03,{v:.09,type:'square'});P.act('hold',.9);if(ab.on){P.toast('Абажур','Чёрные человечки пошли по стенам');P.stamp('abajur','Зажечь абажур')}},{y:Y,pr:-.1});
 P.frame((dt,t)=>{const A=.004+max(0,ab.a-.004)*exp(-(t-ab.p)/9),w=2*PI/4.08,rx=A*sin((t-ab.p)*w),rz=A*.7*cos((t-ab.p)*w*.97);for(const q of[a0,a1]){q.rx=rx;q.rz=rz;q.x=AB[0]+4.15*sin(rz);q.z=AB[1]-4.15*sin(rx)}
  TN.forEach((q,i)=>{q.on=false;if(!ab.on)return;const f=(i*45+t*7)*PI/180,c=sin(f),s=-cos(f);for(const[a,b]of ST){const ex=b[0]-a[0],ez=b[1]-a[1],D=c*ez-s*ex;if(abs(D)<1e-4)continue;const u=((a[0]-AB[0])*ez-(a[1]-AB[1])*ex)/D,v=((a[0]-AB[0])*s-(a[1]-AB[1])*c)/D;if(u<=0||v<.10||v>.90)continue;const l=hypot(ex,ez),nx=ez/l,nz=-ex/l,sg=(AB[0]-a[0])*nx+(AB[1]-a[1])*nz>0?1:-1,k=cl((t-ab.t)/1.4);Object.assign(q,{on:true,x:AB[0]+c*u+nx*sg*.05,z:AB[1]+s*u+nz*sg*.05,dir:to([0,0],[nx*sg,nz*sg]),s:.21*u*k*(1+rz*2),y:Y+1.42+rx*3})}})});

 // ── 7. Балкон: фильтр, дым к собору, вспышка из комнаты ──
 P.mesh('vsp',(m,M)=>{m.set(M.EMIT,0xffffff,1);m.quad([-1.6,-1.2,0],[3.2,0,0],[0,2.4,0],4)});
 for(const d of[0,1])P.mesh('kart'+d,(m,M)=>{const r=rect('raz'),u=x=>r[0]+(r[2]-r[0])*x/308,v=y=>r[1]+(r[3]-r[1])*y/830;m.set(M.SMOOTH,0xe9e4d6);m.rbox(-.058,-.076,-.001,.058,.076,.001,.0008,.5);m.set(M.EMIT,0xcfc7b4,d?.62:.42);m.quad([-.058,-.076,.0012],[.116,0,0],[0,.152,0],1);m.set(M.ATLASLIT,d?[1,1,1]:[.86,.84,.80],d?1:.50);m.pic([-.050,-.066,.0014],[.100,0,0],[0,.131,0],[u(154),v(672),u(258),v(808)],.2)});
 const VS=P.prop('vsp',69.7,Y+1.5,-6,{room:null,on:false}),KA=[0,1].map(d=>P.prop('kart'+d,69.7,Y+1.5,-6,{room:null,on:false})),DM=P.ghost({at:[70.9,-6.25],y:Y+.05,dir:80,g:'m',k:'walk',a:0,smoke:0,ph:7,room:null,look:{h:'m06',b:'m07',top:0x23262e,bot:0x24262b,hair:0x59422e,glasses:0,stub:0}});const bk={t:-99};
 const filter=()=>{bk.t=P.t;P.snd.noise(.05,{f:3600,q:1.5,v:.2});P.take('cig');P.after(.6,()=>P.act('sip',1.9));P.after(1.0,()=>{P.snd.noise(.4,{f:5200,f2:3000,q:.8,v:.05});P.toast('Без фильтра','Дым пошёл к собору')});P.after(7.6,()=>{P.snd.noise(.05,{f:2600,q:2,v:.25});P.snd.tone(5200,.35,{f2:8800,v:.012})});P.after(8.0,()=>{P.toast('Щёлк','Отец снимает из комнаты. Карточка у вас');P.stamp('balkon','Снято с балкона')})};
 P.spot([69.75,-6.05],1.5,'У перил балкона',()=>{
  P.sheet('Балкон на Пестеля','Из комнаты видно вас. А вам отсюда — всю улицу.',[
   ['Снять вид с балкона',()=>P.photo()],
   ['Отломать фильтр и закурить',filter],
   ['Просто постоять']
  ])
 },{y:Y,pr:.1,when:()=>P.t-bk.t>20});
 P.frame((dt,t)=>{const me=P.me,u=t-bk.t,a=me.dir*PI/180,pe=(q,f,s,h,d)=>Object.assign(q,{x:me.x+sin(a)*f+cos(a)*s,z:me.z-cos(a)*f+sin(a)*s,y:me.y+h,dir:d});
  // дым уходит человеческим силуэтом над улицей и тает по дороге
  const g=u-1.6,k=cl(g/1.2)*(1-cl((g-6)/5));DM.gh=.004+(P.mode>2?.5:.3)*k;DM.fume=2.4*k;DM.hid=k<=0||(me.room&&me.room!=='bol'&&me.room!=='pol');if(g>0&&g<12){const x=70.9+g*1.15,z=-6.25-g*.20;DM.x=MX+x;DM.z=z;DM.y=Y+.05+g*.07}
  VS.on=u>7.62&&u<7.74&&!me.room;if(VS.on)pe(VS,.35,0,1.64,me.dir+180);KA.forEach((q,d)=>{q.on=u>7.9&&u<16&&!me.room&&d===(P.mode>2?1:0);if(q.on)pe(q,.36,.075,1.545-.25*(1-cl((u-7.9)/.5))-.25*cl((u-15.4)/.6),me.dir+176)})});

 // ── 8. «Филипс». Это игра, а не факт: на снимках музея приёмника нет. Музыка своя ──
 const RA=mk('radio'),ra={on:0,b:0,n:0};P.mesh('filips',(m,M)=>{m.set(M.EMIT,0xffc56a,.85);m.quad([-.196,.048,.1075],[.392,0,0],[0,.050,0],1);m.set(M.SMOOTH,0x5a3410);for(let i=0;i<13;i++)m.quad([-.18+i*.03,.054,.1080],[.0016,0,0],[0,i%3?.012:.026,0],1);m.set(M.EMIT,0x5cff9a,.95);m.push().T(.165,.245,.1065).RX(PI/2);m.lathe([[.016,0],[.014,.004],[0,.005]],14);m.pop()});
 P.mesh('strel',(m,M)=>{m.set(M.SMOOTH,0xc02018);m.quad([-.0015,.046,.1088],[.003,0,0],[0,.054,0],1)});
 const RG=P.prop('filips',RA.x,RA.y,RA.z,{dir:270,floor:Y,room:'gos',on:false}),RS=P.prop('strel',RA.x,RA.y,RA.z,{dir:270,floor:Y,room:'gos',on:false}),nt=(n,dl,d,v,type='triangle')=>P.snd.tone(440*2**((n-69)/12),d,{v,dl,type,a:.012});
 P.spot([79.85,15.45],1.25,()=>['Покрутить ручку «Филипса»','Крутить дальше','Выключить'][ra.on],()=>{ra.on=(ra.on+1)%3;ra.b=P.t+.9;ra.n=0;P.act('hold',.9);P.snd.noise(ra.on?1.1:.12,{f:900,f2:2600,q:2.5,v:.10});if(ra.on)P.snd.tone(700,.7,{f2:2300,v:.02});if(ra.on===1){P.toast('«Филипс»','Сквозь треск ловится чужая музыка');P.stamp('filips','Поймать волну')}},{y:Y,pr:.2});
 // две станции: медленный свинг и вальс, по такту вперёд; аккорды — основной тон и строение
 const AK=[[[50,'m'],[55,'7'],[48,'M'],[57,'7']],[[57,'m'],[62,'m'],[52,'7'],[57,'m']]],ST2={m:[0,3,7,10],7:[0,4,7,10],M:[0,4,7,11]},ME=[[[0,74],[1.5,77],[2.5,76],[3,74]],[[.5,71],[1.5,74],[3,77]],[[0,76],[2,79],[3.5,76]],[[1,73],[2,76],[2.5,79],[3.5,81]]],ME2=[[[0,76],[1,81],[2,84]],[[0,81],[2,77]],[[0,80],[1,83],[2,76]],[[0,81]]];
 P.frame((dt,t)=>{const me=P.me,V=!me.room?0:me.room==='gos'?1:KIRP.has(me.room)?.35:0;RG.on=ra.on>0;RS.on=ra.on>0;if(RS.on){const x=(ra.on===1?-.07:.10)+.004*sin(t*.6);RS.z=RA.z+x;if(t>ra.b-.05&&V){const w=ra.on===2,bt=w?.44:.52,n=ra.n%4,[r,k]=AK[w?1:0][n],C=ST2[k],N=w?3:4,g=.05*V;for(let i=0;i<N;i++){nt(r-12+(w?i?C[2]:0:C[[0,2,1,2][i]]),i*bt,bt*.9,g*1.1,'sine');if(w?i>0:i%2)for(const c of[1,2,3])nt(r+C[c]+(r<53?12:0),i*bt+.02,.22,g*.28)}for(const[b,q]of(w?ME2:ME)[(n+(ra.n>>3))%4])nt(q,b*bt+(b%1?.04:0),bt*1.5,g*.62);P.snd.noise(N*bt,{f:3000,q:.4,v:.010*V,a:.2});ra.n++;ra.b=t+N*bt}else if(t>ra.b)ra.b=t+.3}});
}
