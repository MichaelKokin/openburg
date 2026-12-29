// Кто живёт в квартире 14 и что здесь можно сделать.
// Люди и разговоры выдуманы, из истории взяты только поступки и образы. Настоящий здесь один — Юрий Сапрыкин,
// директор по развитию музея. Он читает вслух чужие стихи, остальное про него говорит рассказчик, источники в place.json.
// Из строк поэтов — только «Чудаки» Юрия Владимирова (1908–1931): они свободны. Хармс и Введенский ещё нет.
// Точки записаны в метрах чертежа, как в build.js: X вдоль фасада на восток, Z во двор.
import {T,D,VECHER} from './build.js';
import {PYATNA,SOB} from './pics.js';
const {sin,cos,PI,abs,min,max,hypot,atan2,floor,exp,sign}=Math,FL=12.1,TAU=PI*2;
const ss=(a,b,x)=>{const t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)},lp=(a,b,t)=>a+(b-a)*t,ang=a=>((a+180)%360+360)%360-180;
const CA=cos(.843*PI/180),SA=sin(.843*PI/180),U=(x,z)=>[x*CA+z*SA,z*CA-x*SA],ry=d=>PI-d*PI/180;

export default function play(P){
 const {hex}=P,R=P.rnd;
 const pr=(k,X,Z,y,d=180,o={})=>{const[x,z]=T(X,Z);return P.prop(k,x,y,z,{dir:D(d),floor:FL,...o})};
 const put=(q,X,Z,y,d)=>{const p=T(X,Z);q.x=p[0];q.z=p[1];q.y=y;if(d!==undefined)q.dir=D(d)};
 // ── гость в координатах чертежа ──
 let G={X:0,Z:0,y:0,d:0,r:null,sit:false};
 const see=()=>{const e=P.me,[X,Z]=U(e.x,e.z);G={X,Z,y:e.y,d:e.dir-.843,r:e.room,sit:e.sit}};
 P.frame(see);
 const far=(X,Z)=>hypot(G.X-X,G.Z-Z),off=(X,Z)=>abs(ang(atan2(X-G.X,-(Z-G.Z))*180/PI-G.d));
 // ── звуки ──
 const ton=(f,d,o)=>P.snd.tone(f,d,o),nois=(d,o)=>P.snd.noise(d,o),vol=(X,Z,k=3)=>1/(1+(far(X,Z)/k)**2);
 const stuk=(X,Z,n=3,gap=.27,f=150,v=.55,dl=0)=>{const k=vol(X,Z,6)*v;for(let i=0;i<n;i++){nois(.08,{f,q:2.6,v:k,dl:dl+i*gap});ton(f*.5,.10,{v:k*.55,dl:dl+i*gap})}};
 const skrip=(X,Z,f=420,v=.05)=>{const k=vol(X,Z,3)*v;ton(f,.34,{f2:f*1.5,v:k,a:.08,type:'sawtooth'});nois(.4,{f:f*3,f2:f*4.4,q:9,v:k*1.4,a:.05})};
 const royal=(n,dl=0,v=.1)=>{const f=261.63*2**(n/12);ton(f,1.5,{v,a:.004,dl,type:'triangle'});ton(f*2,.8,{v:v*.28,a:.003,dl});ton(f*3,.4,{v:v*.09,a:.002,dl})};
 const GAM=[0,2,4,5,7,9,11],nota=k=>GAM[((k%7)+7)%7]+12*floor(k/7);

 // ─── люди ───
 const who=(X,Z,o)=>P.person({...o,at:T(X,Z),dir:D(o.dir)});
 who(-24.2,16.35,{n:'Смотрительница',y:FL,dir:282,g:'f',look:{h:'f07',b:'f07',top:0x56604e,bot:0x34303a,hair:0xc4bfb6,glasses:1},say:[
  ['Здравствуйте. Тапки в корзине, надевайте прямо на ботинки.',[
   ['Они обе левые',['Правые кончились в марте. Левых ещё тридцать восемь.',[['Как же в них ходить?','Все ходят. На поворотах немного заносит.'],['Понятно']]]],
   ['С чего начать?','С любой комнаты. Кто начинает с первой, потом жалуется, что она первая.'],
   ['Здесь кто-нибудь живёт?','Рыбки, два чижа и я до восьми.']]],
  ['Шкаф в комнате с клеткой видели? Утром он стоял не там.',[
   ['Кто его двигает?','Никто. Я спросила. Изнутри постучали, что никто.'],
   ['А залезть на него можно?','Правил на этот счёт нет. В дверях нагибайте голову.']]],
  ['Если поедете по коридору на велосипеде, не гоните.',[
   ['Почему?','Чем быстрее едут, тем он длиннее. Один к закрытию только до середины добрался.'],
   ['А если медленно?','Тогда кухня сразу. Конфеты на плите, берите по одной.']]],
  ['Рыбок в ванне пять. Насчитаете шесть, значит, одна со стены.',[
   ['Это какая?','Розовая, в дальней комнате у ладони. Посмотрите на неё подольше, она этого не любит.'],
   ['А обратно?','К открытию возвращается. Мокрая.']]],
  ['В гостиной у печи сегодня читают стихи. В микрофон.',[
   ['Можно послушать?','Нужно. Свободные стулья для этого и стоят.'],
   ['А рыбкам не громко?','Они просили погромче.']]],
  ['В гостиной долго у окна не стойте. Напротив подушки выбивают.',[
   ['И что?','Перья потом из рояля достаём.'],
   ['Кто выбивает?','Старушка с четвёртого. Или с третьего. Она там одна, а окон у неё много.']]]]});
 who(-18.05,6.55,{n:'Посетитель',y:FL,dir:184,g:'m',look:{h:'m02',b:'m02',top:0x6f7f8c,bot:0x3a3a40,hair:0x4a382a,glasses:1},say:[
  ['Стою двадцать минут. По-моему, портрет моргнул.',[
   ['Давно?','В самом начале. С тех пор держится.'],
   ['Вам показалось','Конечно показалось. Теперь жду, покажется ли ещё раз.']]],
  ['Вы не знаете, тут можно сидеть?',[
   ['На стуле, наверное','Я садился. Он скрипнул, и в соседней комнате кто-то извинился.'],
   ['На стуле лучше не надо','Вот и он так смотрит.']]],
  ['Мы с женой пришли. Она пошла посмотреть шкаф.',[
   ['И где она?','Шкаф уже вернулся. Она пока нет.'],
   ['Давно ушла?','Шкаф вернулся быстро.']]]]});
 who(-23.15,14.25,{n:'Посетительница',y:FL,dir:70,g:'f',look:{h:'f13',b:'f13',top:0x7a2f35,hair:0x3a2a22},say:[
  ['Тише. Я их считаю.',[
   ['Сколько получается?',()=>FISH.home?'Шесть. Но шестая только что приплыла, и я её не учитываю.':'Пять. Потом вы вошли, и стало четыре.'],
   ['Они вас понимают?','Вот эта понимает. Остальные делают вид.']]],
  ['Воду им носят вёдрами. С четвёртого этажа вниз и опять на четвёртый.',[
   ['Зачем вниз?','Проветрить.'],
   ['Кто носит?','Никто не признаётся. Лестница мокрая.']]]]});
 who(-22.34,20.10,{n:'Человек с чаем',y:10.015,dir:172,g:'m',sit:.47,k:'sitdrink',hold:'cup',look:{h:'m05',b:'m05',top:0x5c5546,bot:0x3a3632,hair:0x8a857c},say:[
  ['Снизу я насчитал семьдесят ступеней, а сверху семьдесят одну. Сижу теперь посередине.',[
   ['И что решили?','Допью и пойду. Осталось понять куда.'],
   ['Может, вы ошиблись?','Может. Но где именно, снизу или сверху?']]],
  ['Чай не мой. Он уже стоял тут горячий.',[
   ['И вы пьёте?','Третий час. Не убывает.'],
   ['Вдруг за ним вернутся?','Вернутся, отдам. Он же полный.']]]]});
 who(-19.3,22.5,{n:'Сосед',dir:52,g:'m',look:{h:'m07',b:'m07',top:0x47503f,hair:0x5a4a3a},k:'smoke',say:[
  ['Вы в музей? Это на четвёртый. Я на третьем.',[
   ['Спасибо','Ко мне тоже заходят. Я уже не спорю, показываю комнату.'],
   ['Звонок работает?','Работает. Только звонит у меня.']]],
  ['Вчера один спрашивал, осталось ли что-нибудь с тех времён.',[
   ['И что вы ответили?','Что осталась лестница. Он пошёл её ещё раз посмотреть.'],
   ['А осталось?','Сквозняк. Его не ремонтировали.']]]]});
 P.walkers(5,{on:'Съезжинская улица'});

 // ─── вечер у печи: Юрий Сапрыкин читает ───
 // Стул у печи, рубашка, джинсы, микрофон и табурет с ноутбуком — по записи вечера 28.03.2026 в этой комнате.
 // Что именно он тут читал, мы не нашли; «Чудаков» выбрали сами: Владимиров был в ОБЭРИУ, стихи из «Ежа» 1930 года.
 P.mesh('mikr',(m,M)=>{m.push().T(0,.016,0).S(.84);m.set(M.SMOOTH,0x17181a);m.lathe([[0,-.150],[.0125,-.150],[.0150,-.146],[.0155,-.03],[.0165,.02],[.0215,.052],[.0225,.062],[.0215,.068]],14);m.set(M.METAL,0x2a2c2f);m.sphere(0,.088,0,.0255,14,.027);m.set(M.SMOOTH,0x0e0f10);m.lathe([[.0255,.085],[.0268,.088],[.0255,.091]],14);m.pop()});
 P.mesh('kniga',(m,M)=>{for(const s of[-1,1]){m.push().RZ(s*.30);const x0=s<0?-.112:0,x1=s<0?0:.112;m.set(M.SMOOTH,0xefe6d2);m.quad([x0+.004,.0078,.079],[.104,0,0],[0,0,-.158],.05);m.set(M.SMOOTH,0xe0d6bf);m.box(x0+.004,.002,-.079,x1-.004,.0075,.079,'xXzZ',9);m.set(M.SMOOTH,0x6a2c26);m.quad([x1,0,.083],[-.112,0,0],[0,0,-.166],.05);m.set(M.SMOOTH,0x5f5a51);for(let k=0;k<15;k++)if(k%5!==4)m.quad([x0+.018,.0084,.062-k*.0088],[[.052,.044,.060,.056][k%4],0,0],[0,0,-.0019],.2);m.pop()}});
 // Очки по снимкам: прямая чёрная планка, у виска квадратный замок, широкая дужка до уха, снизу голый край стекла. Сантиметры от точки между глаз.
 P.mesh('ochki',(m,M)=>{
  const V=(x,y,z)=>[x/100,(y+.104)/100,(z+6.449)/100],Z=x=>3.45-1.55*(x/6.9)**2.2,li=(X,Y)=>t=>{let i=1;while(i<X.length-1&&t>X[i])i++;const k=max(0,min(1,(t-X[i-1])/(X[i]-X[i-1])));return Y[i-1]+(Y[i]-Y[i-1])*k},
   gl=(P0,n)=>{const q=i=>P0[max(0,min(P0.length-1,i))],r=[];for(let i=0;i<P0.length-1;i++)for(let k=0;k<n;k++){const t=k/n,a=q(i-1),b=q(i),c=q(i+1),d=q(i+2);r.push(b.map((v,j)=>v+.5*t*(c[j]-a[j]+t*(2*a[j]-5*v+4*c[j]-d[j]+t*(3*(v-c[j])+d[j]-a[j])))))}r.push(P0.at(-1));return r},
   cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],ed=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)},
   brus=(P0,w,h)=>{const n=P0.length,K=P0.map((p,i)=>{const T=ed(P0[min(n-1,i+1)].map((v,j)=>v-P0[max(0,i-1)][j])),B=ed(cr([0,1,0],T)),N=ed(cr(T,B)),t=i/(n-1);return{p,T,B,N,w:(w.call?w(t):w)/200,h:(h.call?h(t):h)/200}}),at=(k,a,b)=>k.p.map((v,j)=>v+k.B[j]*k.w*a+k.N[j]*k.h*b),tr=(a,b,c,N,A,B,C)=>{const u=B.map((v,j)=>v-A[j]),q=C.map((v,j)=>v-A[j]),g=cr(u,q);g[0]*N[0]+g[1]*N[1]+g[2]*N[2]>0?m.tri(a,b,c):m.tri(a,c,b)};
    for(const[a,b,c,d]of[[1,1,-1,1],[1,-1,1,1],[-1,-1,1,-1],[-1,1,-1,-1]]){const s=m.n,L=[];for(const k of K){const q=a===c?k.B.map(v=>v*a):k.N.map(v=>v*b);for(const[e,f]of[[a,b],[c,d]]){const p=at(k,e,f);L.push([p,q]);m.v(...p,...q,0,0)}}for(let i=0;i<n-1;i++){const v=i*2,q=L[v][1];tr(s+v,s+v+2,s+v+3,q,L[v][0],L[v+2][0],L[v+3][0]);tr(s+v,s+v+3,s+v+1,q,L[v][0],L[v+3][0],L[v+1][0])}}
    for(const[k,g]of[[K[0],-1],[K[n-1],1]]){const s=m.n,q=k.T.map(v=>v*g),L=[[1,1],[1,-1],[-1,-1],[-1,1]].map(([a,b])=>at(k,a,b));for(const p of L)m.v(...p,...q,0,0);tr(s,s+1,s+2,q,L[0],L[1],L[2]);tr(s,s+2,s+3,q,L[0],L[2],L[3])}};
  const VERH=gl([[1.12,0.62],[1.9,0.79],[3.2,0.95],[4.6,1.01],[5.8,1.0],[6.55,0.92]],4),NIZ=gl([[6.55,0.92],[6.66,-0.3],[6.52,-1.6],[6.0,-2.45],[4.9,-2.82],[3.4,-2.92],[2.35,-2.7],[1.72,-1.95],[1.36,-0.85],[1.12,0.62]],4);
  for(const s of[-1,1]){m.set(M.PLASTER,0x0e0d0c);brus(VERH.map(([x,y])=>V(x*s,y,Z(x))),.16,li([0,.13,.83,1],[.27,.36,.42,.50]));
   m.tube(gl([[1.12,0.66],[1.2,-0.12],[1.42,-0.92],[1.62,-1.65]],3).map(([x,y])=>V(x*s,y,Z(x))),.00075,6);m.tube([[6.6,0.96],[6.66,0.4],[6.68,-0.12]].map(([x,y])=>V(x*s,y,Z(x))),.0010,6);
   brus(gl([[6.5,0.9,1.98],[7.0,0.9,1.72],[7.35,0.9,1.1],[7.85,0.95,-1.2],[8.55,1.02,-4.2],[9.05,1.08,-6.4],[9.35,1.0,-8.0],[9.3,-0.2,-10.2]],4).map(q=>V(q[0]*s,q[1],q[2])),.13,li([0,.07,.17,.55,.83,1],[.42,.58,.74,.70,.52,.36]));
   m.set(M.GLOSS,0xa8b0b2);m.tube(NIZ.map(([x,y])=>V(x*s,y,Z(x))),.00045,5);m.set(M.SMOOTH,0x8a8580);m.tube([[1.3,-0.45,3.35],[1.36,-0.85,3.02],[1.34,-1.25,2.8]].map(q=>V(q[0]*s,q[1],q[2])),.00045,5);
   m.glass=true;m.set(M.GLASS,0xe8f2f4,.035);{const ob=[...VERH,...NIZ.slice(1,-1)],c=m.n,n=ob.length;m.v(...V(3.8*s,-1.0,Z(3.8)),0,0,1,0,0);for(const[x,y]of ob)m.v(...V(x*s,y,Z(x)),0,0,1,0,0);for(let i=0;i<n;i++){const a=c+1+i,b=c+1+(i+1)%n;s>0?m.tri(c,b,a):m.tri(c,a,b)}}m.glass=false}
  const mo=[];for(let i=0;i<11;i++){const x=-1.14+2.28*i/10,k=1-(x/1.14)**2;mo.push(V(x,0.62+.13*k,Z(1.12)+.10*k))}m.set(M.PLASTER,0x0e0d0c);m.tube(mo,.00095,7)});
 const CHUD={a:'Юрий Владимиров',t:'Чудаки',y:1930,l:[
  'Я послал на базар чудаков,\nДал чудакам пятаков:\nОдин пятак — на кушак,\nДругой пятак — на колпак,\nА третий пятак — так.',
  'По пути на базар чудаки\nПерепутали все пятаки:\nКоторый пятак — на кушак,\nКоторый пятак — на колпак,\nА который пятак — так.',
  'Только ночью пришли чудаки,\nПринесли мне назад пятаки.',
  '— Извините,\nНо с нами беда:\nМы забыли —\nКоторый куда:',
  'Который пятак — на кушак,\nКоторый пятак — на колпак,\nА который пятак — так.']};
 const [SPX,SPZ,SPD]=VECHER[0],SAP=who(SPX,SPZ,{n:'Юрий Сапрыкин',y:FL,dir:SPD,g:'m',k:'sitmic',sit:.465,quiet:2,look:{who:'saprykin',glasses:'ochki'},two:['mikr','kniga']});
 const SLU=[[3,'f',{h:'f09',b:'f09',top:0x3d4c4a,bot:0x2c2c33,hair:0x6b4a30}],[4,'m',{h:'m09',b:'m09',top:0x7a6a4c,bot:0x33363c,hair:0x8d867a,glasses:1}],[6,'f',{h:'f12',b:'f14',top:0x7a4a3c,bot:0x2b2e35}]].map(([i,g,look])=>{const[X,Z,d]=VECHER[i],q=d*Math.PI/180;return who(X+Math.sin(q)*.06,Z-Math.cos(q)*.06,{y:FL,dir:d,g,k:'sit',sit:.465,quiet:2,look})});
 const VE={v:null,n:0,t:-99},hlop=()=>{VE.n++;VE.t=P.t;for(const n of SLU)n.k='sitclap';P.snd.clap();P.after(3.6,()=>{for(const n of SLU)n.k='sit'})},startVerse=delay=>{if(VE.v?.on)return;for(const n of SLU)n.k='sit';VE.v=P.verse(SAP,CHUD,{end:hlop,delay})},chitat=()=>startVerse(0);
 P.spot(T(SPX-.30,SPZ-.22),1.75,'Юрий Сапрыкин',()=>P.ask('Юрий Сапрыкин',[VE.n?'Закрыл книгу на пальце и ждёт, не попросят ли ещё.':'Сидит у печи с микрофоном и книжкой, рядом на табурете ноутбук в наклейках. Теперь он здесь директор по развитию.',[
  [VE.n?'Попросить ещё раз':'Попросить почитать',null,chitat],
  ['Кто это?',['Журналист. В двухтысячных был главным редактором «Афиши», потом основал «Полку», проект о книгах. В музее с марта 2026-го.',[['Попросить почитать',null,chitat],['Понятно',null]]]],
  ['Что тут бывает по вечерам?',['Двадцать восьмого марта 2026-го он сидел у этой же печи с Натальей Чумаковой, говорили о Летове и Введенском. Есть запись на ютубе.',[['Попросить почитать',null,chitat],['Найду',null]]]],
  ['Не мешать',null]]],T(SPX,SPZ)),{y:FL,pr:.2,when:()=>!VE.v?.on});
 for(const i of[2,5,7]){const[X,Z,d]=VECHER[i],p=T(X,Z);P.spot(p,1.25,'Сесть и послушать',()=>{P.sit(p[0],p[1],FL+.465,D(d));const delay=1.8;if(P.t+delay-VE.t>8||!VE.n)startVerse(delay)},{y:FL,pr:-.1})}
 for(const[X,Z,y,d]of[[-17.15,1.35,.46,200],[-18.5,1.1,.46,175],[-19.35,1.15,.46,170],[-12.05,1.70,.50,144],[-15.74,10.28,.46,235],[-21.40,14.82,.46,100],[VECHER[1][0],VECHER[1][1],.465,VECHER[1][2]]]){const p=T(X,Z);P.spot(p,1.35,'Присесть',()=>P.sit(p[0],p[1],FL+y,D(d)),{y:FL,pr:-.35})}
 {const[x,z]=T(-14.95,10.45);P.cat([x,z],{n:'Пуся',y:FL,dir:D(60),say:'Открыла один глаз. Второй не стала'})}

 // ─── двери открываются сами: сосновая 7|К и дверь со двора на лестницу ───
 // полотно от петли (x=0) в сторону s: щит и филёнки с двух сторон
 const pol=(m,w,h,t,mt,c,c2,L,s=1)=>{const b=(x0,y0,x1,y1,z0,z1,f='xXyYzZ')=>{const a=s*x0,e=s*x1;m.box(min(a,e),y0,z0,max(a,e),y1,z1,f,.5)};m.set(mt,c);b(0,0,w,h,-t/2,t/2);
  for(const[x0,y0,x1,y1]of L)for(const e of[-1,1]){const A=e*t/2,B=A+e*.011,C=A+e*.006,q=(a,d)=>[min(a,d),max(a,d)];m.set(mt,c2);b(x0,y0,x1,y0+.022,...q(A,B));b(x0,y1-.022,x1,y1,...q(A,B));b(x0,y0,x0+.022,y1,...q(A,B));b(x1-.022,y0,x1,y1,...q(A,B));m.set(mt,c);b(x0+.055,y0+.055,x1-.055,y1-.055,...q(A,C))}};
 const ruchka=(m,M,x,y,t,c=0xe9e6dc)=>{for(const e of[-1,1]){m.set(M.COPPER,0x9a7a40);m.push().T(x,y,e*t/2).RX(e*PI/2);m.lathe([[.026,0],[.022,.008],[.008,.012],[.008,.04]],10);m.pop();m.set(M.GLOSS,c);m.sphere(x,y,e*(t/2+.055),.026,10,.024)}};
 P.mesh('dv7',(m,M)=>{pol(m,.92,2.17,.044,M.WOOD,0xb08c60,0x8a6a45,[[.10,.14,.41,.78],[.51,.14,.82,.78],[.10,.94,.82,1.26],[.10,1.40,.41,2.05],[.51,1.40,.82,2.05]]);ruchka(m,M,.85,1.03,.044,0x1c1a18)});
 P.mesh('dvd',(m,M)=>{pol(m,1.07,2.11,.05,M.TIN,0x5a3a2c,0x43291f,[[.12,.14,.95,.92],[.12,1.08,.95,1.98]]);ruchka(m,M,.98,1.02,.05,0x26221f);m.set(M.SMOOTH,0x17181a);m.box(.40,1.60,.025,.66,1.72,.031,'xXyYZ',1);m.set(M.SMOOTH,0xe9e4d6);for(let i=0;i<3;i++)m.box(.43,1.625+i*.028,.031,.63-.05*i,1.637+i*.028,.0325,'Z',1)});
 const DV=[{k:'dv7',X:-23.24,Z:8.09,y:FL+.012,b:180,c:[-22.78,8.1],r:1.7,f:FL,o:{room:'vved'}},{k:'dvd',X:-21.10,Z:20.225,y:.125,b:270,c:[-21.1,20.76],r:2.2,f:.1,o:{room:null,floor:0}}];
 for(const e of DV){e.a=0;e.w=0;e.q=pr(e.k,e.X,e.Z,e.y,e.b,e.o)}
 P.frame(dt=>{for(const e of DV){const w=far(...e.c)<e.r&&abs(G.y-e.f)<1.4?1:0;if(w!==e.w){e.w=w;skrip(...e.c,e.k==='dvd'?190:330)}e.a+=((w?98:0)-e.a)*(1-exp(-dt*3.4));e.q.dir=D(e.b-e.a)}});

 // ─── чижи в клетке ───
 P.mesh('chizh',(m,M)=>{m.push().T(0,.030,0).RX(-.55);m.push();m.S(1,1,1.55);m.set(M.SMOOTH,0xb9b43a);m.sphere(0,0,0,.021,10);m.pop();m.set(M.SMOOTH,0x79862f);m.push().T(0,.008,-.004);m.S(.92,.8,1.45);m.sphere(0,0,0,.021,8);m.pop();
  for(const s of[-1,1]){m.push().T(s*.0175,.002,-.008);m.S(.35,.8,1.7);m.set(M.SMOOTH,0x23241c);m.sphere(0,0,0,.016,8);m.pop();m.set(M.SMOOTH,0xd8cc3c);m.box(s*.0225-.002,-.003,-.010,s*.0225+.002,.004,.004,'xXyYzZ',1)}
  m.set(M.SMOOTH,0x2a2b20);m.box(-.007,-.004,-.066,.007,.002,-.026,'xXyYz',1);m.pop();
  m.set(M.SMOOTH,0xb0ab3c);m.sphere(0,.056,.021,.0145,10);m.set(M.SMOOTH,0x1a1a16);m.sphere(0,.0625,.0205,.0122,8,.010);m.set(M.SMOOTH,0xcfc7ae);m.push().T(0,.054,.034).RX(PI/2);m.lathe([[.0045,0],[0,.012]],6);m.pop();m.set(M.GLOSS,0x0b0b0a);for(const s of[-1,1])m.sphere(s*.0125,.0585,.0275,.0022,5);
  m.set(M.SMOOTH,0x6a4a3a);for(const s of[-1,1])m.tube([[s*.007,.016,0],[s*.008,0,.004]],.0014,4)});
 const PER=[[.626,-.04],[.756,.06]],CH=[{x:-.07,l:0},{x:.06,l:1}].map((b,i)=>({...b,t:1+i,u:1,d:120+i*90,q:pr('chizh',-13.02,15.17,FL+.7,180,{room:'dev'})}));
 let trel=2;P.frame((dt,t)=>{if(G.y<FL-1)return;const near=far(-13.02,15.17);
  for(const b of CH){b.t-=dt;if(b.t<0){b.t=.7+R()*3.4;if(R()<.55){b.fx=b.x;b.fl=b.l;b.x=(R()-.5)*.24;if(R()<.5)b.l=1-b.l;const o=CH[b===CH[0]?1:0];if(o.l===b.l&&abs(o.x-b.x)<.06)b.x=o.x+(o.x>0?-.08:.08);b.u=0;b.d=b.x>b.fx?100:260}else b.d+=(R()-.5)*130}b.u=min(1,b.u+dt/.22);const e=b.u,a=PER[b.fl??b.l],c=PER[b.l],x=lp(b.fx??b.x,b.x,e);put(b.q,-13.02+x,15.17+lp(a[1],c[1],e),FL+lp(a[0],c[0],e)+.05*sin(e*PI)+(e===1?.0015*sin(t*9+b.x*50):0),b.d+4*sin(t*2.3+b.x*40))}
  if(near<11&&(trel-=dt)<0){trel=2.2+R()*5.5;const v=.055/(1+(near/2.6)**2);if(v>.0025){let q=0;const n=3+floor(R()*6),f=3500+R()*900;for(let i=0;i<n;i++){const k=f*(1+.32*sin(i*1.9+f)),d=.045+R()*.06;ton(k,d,{f2:k*(i%2?1.28:.78),v,a:.008,dl:q});q+=d+.02+R()*.035}if(R()<.5)for(let i=0;i<7;i++)ton(5100-i*60,.022,{f2:4300,v:v*.7,a:.004,dl:q+.05+i*.034})}}});

 // ─── рыбки в ванне и та, что уплыла со стены ───
 const ryb=(c,f)=>(m,M)=>{m.push().RX(PI/2);m.set(M.GLOSS,c);m.push();m.S(.52,1,.86);m.lathe([[0,-.036],[.007,-.031],[.015,-.018],[.020,0],[.018,.016],[.011,.029],[0,.036]],12);m.pop();m.pop();m.set(M.SMOOTH,f);
  const pl=(a,b,c1,d)=>{for(const e of[-1,1]){const s=m.n;for(const p of e>0?[a,b,c1,d]:[d,c1,b,a])m.v(...p,e,0,0,0,0);m.tri(s,s+1,s+2);m.tri(s,s+2,s+3)}};pl([0,.002,-.034],[0,.024,-.066],[0,.006,-.056],[0,0,-.036]);pl([0,0,-.036],[0,-.006,-.056],[0,-.022,-.064],[0,-.004,-.034]);pl([0,.017,.010],[0,.030,-.004],[0,.026,-.018],[0,.015,-.014]);m.set(M.GLOSS,0x0c0c0c);for(const s of[-1,1])m.sphere(s*.0085,.004,.024,.0032,6)};
 P.mesh('zolo0',ryb(0xe2611c,0xf08a3c));P.mesh('zolo1',ryb(0xf0e9dd,0xf6d9c6));P.mesh('zolo2',ryb(0xe48aa0,0xf0b4c2));
 const VN=[-22.26,13.88],SV=['zolo0','zolo1','zolo0','zolo0','zolo1','zolo2'].map((k,i)=>({f:i*1.13,w:(i%2?-1:1)*(.20+.07*R()),r:.52+.40*((i*.37)%1),h:.27+.030*(i%4),q:pr(k,...VN,FL+.3,0,{room:'van',on:i<5,s:i===5?1.12:1})}));
 const FISH={s:0,see:0,go:0,home:0,v:0};
 P.frame((dt,t)=>{for(const b of SV){b.f+=b.w*dt*(1+.7*sin(t*.31+b.h*90));const x=cos(b.f)*.185*b.r,z=sin(b.f)*.54*b.r,x2=cos(b.f+sign(b.w)*.12)*.185*b.r,z2=sin(b.f+sign(b.w)*.12)*.54*b.r;put(b.q,VN[0]+x,VN[1]+z,FL+b.h+.014*sin(t*.8+b.f),atan2(x2-x,-(z2-z))*180/PI+11*sin(t*8+b.h*70))}});
 // пятно краски из тонких столбиков: f(u,v) больше нуля — закрашено; b(u) — изгиб, s=-1 — зеркально
 const kraska=(m,f,w,h,nx,ny,o={})=>{const s=o.s??1,cx=o.cx??.5;for(let i=0;i<nx;i++){const u=(i+.5)/nx,x0=(i/nx-cx)*w*s,x1=((i+1)/nx-cx)*w*s,e0=o.b?.(i/nx)??0,e1=o.b?.((i+1)/nx)??0;let a=-1,p=f(u,0);if(p>0)a=0;for(let j=1;j<=ny;j++){const q=j===ny?-1:f(u,j/ny);if(p<=0&&q>0)a=(j-1+p/(p-q))/ny;if(p>0&&q<=0){const y0=(.5-a)*h,y1=(.5-(j-1+p/(p-q))/ny)*h,k=m.n;for(const[x,y]of[[x0,y1+e0],[x1,y1+e1],[x1,y0+e1],[x0,y0+e0]])m.v(x,y,o.z??0,0,0,1,x,y);if(s>0){m.tri(k,k+1,k+2);m.tri(k,k+2,k+3)}else{m.tri(k,k+2,k+1);m.tri(k,k+3,k+2)}}p=q}}};
 // нарисованная рыбка: шесть кадров изгиба, головой налево и направо
 for(const s of[1,-1])for(let k=0;k<6;k++)P.mesh('rs'+(s>0?'l':'r')+k,(m,M)=>{m.set(M.SMOOTH,0xc77d8c);kraska(m,PYATNA.ryba,.105,.066,58,40,{s,cx:.42,b:u=>(u*u*.012+.0012)*sin(k/6*TAU-u*3.4)})});
 // путь по стенам: комната, куда смотрит стена, точки X, Z, высота
 const PUT=[['vved',110.3,[[-24.312,5.51,1.32],[-25.20,7.92,1.46]]],['vved',0,[[-25.18,8.04,1.46],[-24.2,8.04,1.62],[-23.28,8.04,1.42]]],['kor',90,[[-23.25,8.08,1.42],[-23.25,8.62,1.5]]],['kor',180,[[-23.30,8.65,1.55],[-23.94,8.65,1.95]]],['kor',270,[[-23.96,8.62,2.0],[-23.96,8.33,2.1]]],['kor',180,[[-24.0,8.30,2.12],[-25.32,8.30,2.12]]],['kor',110.3,[[-25.36,8.36,2.05],[-25.9,9.82,1.25]]],['proh',110.3,[[-25.94,9.93,1.2],[-26.9,12.5,1.08],[-27.45,13.98,1.2],[-27.83,15.02,2.0]]],['kuh',180,[[-26.72,15.18,2.2],[-25.2,15.18,1.75],[-23.75,15.18,1.6]]],['kuh',90,[[-23.69,15.17,1.6],[-23.69,14.99,1.62]]],['van',0,[[-23.72,14.97,1.75],[-23.62,14.97,2.2],[-22.86,14.96,2.24],[-22.3,14.96,1.5],[-21.92,14.96,1.15]]],['van',270,[[-21.86,14.9,1.1],[-21.86,14.3,.92],[-21.86,13.95,.52]]]];
 const LEG=[];let LL=0;for(const[r,n,q]of PUT)for(let i=1;i<q.length;i++){const a=q[i-1],b=q[i],l=hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),c=ry(n);LEG.push({r,n,a,b,l,s0:LL,dx:(b[0]-a[0])*cos(c)-(b[1]-a[1])*sin(c),dy:b[2]-a[2],nx:sin(n*PI/180)*.012,nz:-cos(n*PI/180)*.012});LL+=l}
 const RQ=pr('rsl0',-24.312,5.51,FL+1.32,110.3,{room:'vved'});let fz=0,mig=0;
 const ryba=s=>{let L=LEG[0];for(const e of LEG)if(s>=e.s0)L=e;const u=min(1,(s-L.s0)/L.l);put(RQ,lp(L.a[0],L.b[0],u)+L.nx,lp(L.a[1],L.b[1],u)+L.nz,FL+lp(L.a[2],L.b[2],u),L.n);RQ.mr=L.r;const lf=L.dx<=0;RQ.rz=lf?-atan2(L.dy,-L.dx):atan2(L.dy,L.dx);RQ.k=P.id+':rs'+(lf?'l':'r')+(floor(fz)%6);RQ.s=1+.65*ss(0,1.2,s)};
 P.frame(dt=>{const F=FISH;if(F.home)return;const d=hypot(G.X-RQ0().X,G.Z-RQ0().Z);
  if(!F.go){if(G.r==='vved'&&d<2.7&&off(-24.31,5.51)<17)F.see+=dt;else F.see=max(0,F.see-dt*2);fz+=dt*(F.see>1?3+F.see*4:.0);if(F.see>3){F.go=1;ton(620,.12,{f2:240,v:.06});P.line('Рыбка','Не выдержала и поплыла.')}}
  else{const v=d>4.6?0:d>2.6?.42:.62+.35*ss(2.2,.8,d);F.v+=(v-F.v)*(1-exp(-dt*3));F.s+=F.v*dt;fz+=dt*(4+F.v*13);if((mig-=dt)<0&&F.v>.2){mig=.5+R()*.7;ton(900+R()*500,.07,{f2:420,v:.018})}
   if(F.s>=LL){F.home=1;RQ.on=false;SV[5].q.on=true;SV[5].f=0;ton(760,.16,{f2:210,v:.09});nois(.3,{f:1400,f2:500,q:1.2,v:.09});P.toast('Рыбка доплыла','Теперь в ванне их шесть');return}}
  ryba(F.s)});
 const RQ0=()=>{const[X,Z]=U(RQ.x,RQ.z);return{X,Z}};

 // ─── шкаф, который ездит ───
 const K1=0x3a2a20,K2=0x62402f;
 P.mesh('shk',(m,M)=>{const w=.585,d=.215,b=(c,mt,...a)=>{m.set(mt,c);m.box(...a)};b(K1,M.WOOD,-w-.02,0,-d,w+.02,.13,d+.022,'xXYZz',.5);b(K1,M.WOOD,-w,.13,-d,-w+.026,2.0,d,'xXZz',.5);b(K1,M.WOOD,w-.026,.13,-d,w,2.0,d,'xXZz',.5);b(0x3a2417,M.SMOOTH,-w+.02,.13,-d,w-.02,2.0,-d+.014,'zZ',.5);b(0x6a452c,M.WOOD,-w,.13,-d,w,.146,d,'Y',.5);b(0x3a2417,M.SMOOTH,-w,1.96,-d,w,1.99,d,'y',.5);
  for(const[y0,y1,e]of[[1.97,2.02,.004],[2.02,2.06,.028],[2.06,2.10,.052],[2.10,2.135,.066],[2.135,2.15,.05]])b(e===.028?K2:K1,M.WOOD,-w-e,y0,-d,w+e,y1,d+.02+e,'xXyYzZ',.5);
  for(let i=0;i<4;i++)b([0xb98350,0xa9713f,0xc08a55,0xa06a3c][i],M.WOOD,-w-.05+i*.3,2.15,-d+.004,-w-.05+i*.3+.292,2.158,d+.05,'xXzZY',.5)});
 for(const s of[1,-1])P.mesh(s>0?'stvl':'stvr',(m,M)=>{pol(m,.553,1.82,.022,M.WOOD,K1,K2,[[.075,.10,.478,.66],[.075,.78,.478,1.72]],s);if(s<0){m.set(M.COPPER,0x8a6c3a);m.push().T(-.515,.93,.011).RX(PI/2);m.lathe([[.017,0],[.010,.006],[.008,.02]],10);m.pop();m.set(M.GLOSS,0xf0ede4);m.sphere(-.515,.93,.042,.024,12,.022);m.set(M.METAL,0x2a2520);m.box(-.522,.84,.011,-.508,.862,.0125,'Z',1)}});
 P.mesh('svet',(m,M)=>{m.set(M.EMIT,0xffcf8a,.55);m.sphere(0,1.45,0,.10,12);m.set(M.SMOOTH,0x141416);m.tube([[0,1.98,0],[0,1.54,0]],.012,5);m.set(M.WOOD,0x6a3a24);m.box(-.2,.42,-.16,.2,.46,.16,'xXyYzZ',.5);for(const a of[-1,1])for(const c of[-1,1])m.box(a*.17-.02,0,c*.13-.02,a*.17+.02,.42,c*.13+.02,'xXzZ',.5);m.box(-.2,.46,-.17,.2,1.0,-.13,'xXYzZ',.5)});
 const TR=[[-15.01,11.99,90,0],[-13.45,11.99,90,2.4],[-13.45,9.55,90,2.9],[-13.79,9.45,90,1.0],[-13.79,4.9,90,4.7],[-13.79,4.9,0,2.0],[-13.79,2.19,0,2.8],[-18.4,2.19,0,5.0],[-18.4,5.3,0,3.0],[-18.4,5.3,90,2.0],[-20.13,5.3,90,1.9]],TB=TR.map((_,i)=>{const n=TR.length-1,p=TR[n-i];return[p[0],p[1],p[2],i?TR[n-i+1][3]:0]});
 const SH={X:-15.01,Z:11.99,ox:0,oz:0,d:90,at:0,o:[0,0,0],want:0,ride:null,on:0,off:0,shake:0,hop:0,tk:2,my:0,py:0,hd:90};
 const LV=[0,1,2].map(i=>{const s=.42**i,o={s,room:'dev',on:!i};return{c:pr('shk',-15.01,11.99,FL,90,o),l:pr('stvl',-15.01,11.99,FL,90,o),r:pr('stvr',-15.01,11.99,FL,90,o)}}),SVT=pr('svet',-15.01,11.99,FL,90,{s:.07,room:'dev',on:false});
 const gde=(X,Z)=>Z>11?'dev':Z>8.22?'per':X>-16.24?'gost':'stol';
 const shkMenu=()=>P.ask('Шкаф',[SH.want?'Внутри комната, в ней шкаф поменьше. Из него выглядывает ещё один.':'Тёмный, тяжёлый, верх из нестроганых досок. Изнутри кто-то постучал.',[
  ['Залезть наверх',null,()=>{SH.want=0;SH.on=1;SH.off=0;SH.hd=SH.d;SH.my=0;SH.ride={i:1,t:0,w:1.7,L:SH.at?TB:TR};const[x,z]=T(SH.X,SH.Z);P.sit(x,z,FL+2.16);P.look([P.me.x+99*sin(D(SH.d)*PI/180),P.me.z-99*cos(D(SH.d)*PI/180)],P.me.y+1.64-14);stuk(SH.X,SH.Z,2,.3,130,.6,.5);SH.shake=1.6}],
  [SH.want?'Закрыть дверцы':'Открыть дверцы',null,()=>{SH.want=SH.want?0:1;skrip(SH.X,SH.Z,300,.07)}],
  ['Постучать в ответ',null,()=>{stuk(SH.X,SH.Z,3,.25,190,.5);stuk(SH.X,SH.Z,3,.25,420,.28,1.2);stuk(SH.X,SH.Z,3,.25,900,.14,2.3);SH.shake=1.2;P.line('Шкаф','Ответили трое, один тише другого.')}]]],T(SH.X,SH.Z));
 const SS=P.spot(T(-14.7,11.99),1.75,'Шкаф',shkMenu,{y:FL,when:()=>!SH.ride,pr:.25});
 if(!SH.at&&R()<2)stuk(-99,-99,0);
 P.frame((dt,t)=>{const S=SH,r=S.ride;let mv=0,vx=0,vz=0;
  if(r){if(r.w>0)r.w-=dt;else{const a=r.L[r.i-1],b=r.L[r.i];r.t+=dt/b[3];const e=ss(0,1,min(1,r.t)),x=lp(a[0],b[0],e),z=lp(a[1],b[1],e);vx=x-S.X;vz=z-S.Z;S.X=x;S.Z=z;S.d=lp(a[2],b[2],e);mv=min(1,hypot(vx,vz)/max(dt,.001)/.6);if(r.t>=1){r.i++;r.t=0;if(r.i===5||r.i===8)r.w=.5;if(r.i>=r.L.length){S.ride=null;S.at^=1;stuk(S.X,S.Z,3,.3,130,.6,.4);S.shake=1.2;if(S.on)P.line('Шкаф','Постучали три раза. Видимо, приехали.')}}}
   if((S.tk-=dt)<0){S.tk=mv>.1?.46:1.3;const k=vol(S.X,S.Z,5);if(mv>.1)nois(.11,{f:95,q:1.6,v:.42*k});else stuk(S.X,S.Z,1,.2,140,.3)}}
  else if(G.r==='dev'&&S.at===0&&!S.want&&(S.tk-=dt)<0){S.tk=6+R()*7;stuk(S.X,S.Z,2+floor(R()*2),.24,150,.34);S.shake=.7}
  S.shake=max(0,S.shake-dt);const j=min(1,S.shake*2)*.0075*sin(t*37),wb=mv*.011*sin(t*13.6);S.hop=mv*.012*abs(sin(t*6.8));
  for(let i=0;i<3;i++){const o=S.want&&(!i||S.o[i-1]>62)?112:0,q=S.o[i];S.o[i]=q+(o-q)*(1-exp(-dt*(o?2.6:4)));if(o&&q<1&&S.o[i]>=1&&i)skrip(S.X,S.Z,300*1.9**i,.05/(i+1))}
  let px=S.X,pz=S.Z,py=FL+S.hop,s=1;const y0=ry(S.d),c=cos(y0),n=sin(y0),mr=gde(S.X,S.Z);
  for(let i=0;i<3;i++){const L=LV[i],w=(x,y,z)=>[px+(x*c+z*n)*s,pz+(z*c-x*n)*s,py+y*s],vis=!i||S.o[i-1]>1.5;for(const k in L){L[k].on=vis;L[k].mr=mr;L[k].rz=j+wb}
   put(L.c,...w(0,0,0),S.d);put(L.l,...w(-.56,.146,.226),S.d+S.o[i]);put(L.r,...w(.56,.146,.226),S.d-S.o[i]);const N=w(0,.147,-.045);[px,pz,py]=N;s*=.42}
  SVT.on=S.o[2]>1.5;SVT.mr=mr;put(SVT,px,pz,py,S.d);
  {const p=T(S.X+n*.3,S.Z+c*.3);SS.x=7000+p[0];SS.z=p[1];SS.rm=mr}
  // гость верхом: в дверях пригибается, смотрит по ходу, пока сам не повернёт голову
  if(S.on){const hr=S.hd*PI/180,hx=sin(hr),hz=-cos(hr),ax=abs(hx*c-hz*n),of=-(ax*.40+(1-ax)*.09);S.ox+=((r?of*hx:0)-S.ox)*(1-exp(-dt*1.6));S.oz+=((r?of*hz:0)-S.oz)*(1-exp(-dt*1.6));const[x,z]=T(S.X+S.ox,S.Z+S.oz),dk=max(ss(1.25,.55,abs(S.Z-11)),ss(1.5,.8,abs(S.Z-8.22)),S.Z<4?ss(1.3,.6,abs(S.X+16.23)):0),y=FL+2.16-.52*dk+S.hop;
   if(!G.sit&&!S.off){const a=S.d*PI/180;S.off=1;S.to=T(S.X+sin(a)*.95,S.Z-cos(a)*.95);P.move(S.to[0],S.to[1],FL,D(S.d))}
   if(S.off&&!P.me.sit&&hypot(P.me.x-S.to[0],P.me.z-S.to[1])<1.2){S.on=S.off=0}
   else{let d=P.me.dir;if(S.set!==undefined&&abs(ang(d-S.set))>.25)S.my=2.5;S.my=max(0,S.my-dt);if(mv>.15)S.hd=atan2(vx,-vz)*180/PI;const q=ang(D(S.hd)-d);if(r&&!(r.w>0)&&S.my<=0)d+=max(-55,min(55,q*1.4))*dt;S.set=((d%360)+360)%360;P.sit(x,z,y,S.set)}}
  else S.set=undefined});

 // ─── сон о коридоре: чем быстрее едешь, тем он длиннее ───
 const VK=[[-.165,-.27],[.165,-.27]];
 P.mesh('trik',(m,M)=>{const kr=0x7d1f1a;for(const[x,z]of VK){m.push().T(x,.11,z).RZ(PI/2);m.set(M.SMOOTH,0x1a1a1b);m.lathe([[.094,-.012],[.11,-.012],[.11,.012],[.094,.012]],18);m.lathe([[.094,.012],[.094,-.012]],18);m.set(M.METAL,0x8a857a);m.lathe([[0,-.016],[.016,-.016],[.016,.016],[0,.016]],8);for(let k=0;k<4;k++){const a=k*PI/4,c=cos(a)*.095,s=sin(a)*.095;m.tube([[-c,0,-s],[c,0,s]],.0025,4)}m.pop()}
  m.set(M.METAL,0x4a4642);m.tube([[-.18,.11,-.27],[.18,.11,-.27]],.009,6);m.set(M.CARPAINT,kr);m.tube([[0,.11,-.27],[0,.30,-.20],[0,.36,-.05],[0,.40,.16],[0,.44,.24]],.014,8);m.tube([[-.10,.11,-.27],[0,.30,-.18],[.10,.11,-.27]],.010,6);
  m.set(M.CARPAINT,kr);m.tube([[0,.62,.215],[0,.44,.25],[0,.40,.26]],.013,8);for(const s of[-1,1])m.tube([[0,.41,.257],[s*.032,.38,.265],[s*.036,.19,.31]],.008,6);m.set(M.CHROME,0xb8b4aa);m.tube([[-.20,.655,.12],[-.14,.665,.19],[0,.64,.215],[.14,.665,.19],[.20,.655,.12]],.0095,8);m.set(M.SMOOTH,0x171718);for(const s of[-1,1]){m.tube([[s*.20,.655,.12],[s*.215,.65,.05]],.014,8);m.sphere(s*.215,.65,.05,.0155,8);m.sphere(s*.20,.655,.12,.0155,8)}
  m.set(M.LEATHER,0x3a2318);m.push().T(0,.395,-.09);m.S(1,.35,1.25);m.sphere(0,0,0,.095,12);m.pop();m.set(M.COPPER,0xc9a14a);m.sphere(.085,.69,.185,.024,10,.018)});
 P.mesh('kole',(m,M)=>{m.push().RZ(PI/2);m.set(M.SMOOTH,0x1a1a1b);m.lathe([[.168,-.013],[.19,-.013],[.19,.013],[.168,.013]],24);m.lathe([[.168,.013],[.168,-.013]],24);m.set(M.METAL,0x8a857a);m.lathe([[0,-.022],[.018,-.022],[.018,.022],[0,.022]],8);for(let k=0;k<6;k++){const a=k*PI/6,c=cos(a)*.17,s=sin(a)*.17;m.tube([[-c,0,-s],[c,0,s]],.0026,4)}m.pop();m.set(M.METAL,0x5c574e);m.tube([[-.055,0,0],[-.055,.07,0],[-.12,.07,0]],.007,5);m.tube([[.055,0,0],[.055,-.07,0],[.12,-.07,0]],.007,5);m.set(M.SMOOTH,0x1a1a1b);m.box(-.13,.055,-.03,-.07,.085,.03,'xXyYzZ',1);m.box(.07,-.085,-.03,.13,-.055,.03,'xXyYzZ',1)});
 const SG=3.2,sv=(x,y,z)=>{let s=.17;for(let k=-1;k<2;k++)s+=1.05/(1+1.5*((x*x)*.6+(y-2.62)**2*.7+(z-1.6+k*SG)**2));return min(1.25,s)};
 P.mesh('seg',(m,M)=>{const sh=(o,u,v,nu,nv,c,mt)=>{const N=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],s=m.n,lu=hypot(...u),lv=hypot(...v);for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const a=i/nu,b=j/nv,p=[0,1,2].map(k=>o[k]+u[k]*a+v[k]*b),q=sv(...p),e=c(p);m.set(mt,[e[0]*q,e[1]*q*.97,e[2]*q*.90]);m.v(...p,...N,a*lu,b*lv)}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const k=s+j*(nu+1)+i;m.tri(k,k+1,k+nu+2);m.tri(k,k+nu+2,k+nu+1)}};
  const W=.61,H=3.2,st=p=>{const n=.5+.5*sin(p[1]*7.3+sin(p[2]*TAU/SG*2)*2.2)*sin(p[2]*TAU/SG*3+p[0]*4),k=ss(.55,.8,n);return[lp(1.0,.80,k),lp(.88,.67,k),lp(.66,.48,k)]},po=()=>[.84,.68,.54],pt=()=>[.90,.86,.76];
  sh([W,0,0],[0,0,SG],[0,H,0],16,12,st,M.PLASTER);sh([-W,0,SG],[0,0,-SG],[0,H,0],16,12,st,M.PLASTER);for(let i=0;i<6;i++){const x=-W+i*2*W/6;sh([x+.002,0,SG],[2*W/6-.004,0,0],[0,0,-SG],1,16,i%2?po:()=>[.77,.61,.47],M.WOOD)}sh([-W,H,0],[2*W,0,0],[0,0,SG],3,16,pt,M.SMOOTH);m.set(M.SMOOTH,0x1c130d);m.quad([-W-.04,-.004,SG+.02],[2*W+.08,0,0],[0,0,-SG-.04],4);
  // две двери наискосок, на каждой один и тот же гвоздь
  for(const[s,z,c,d,mt]of[[1,.62,0xbf9a6c,0x8f6d48,M.WOOD],[-1,1.98,0x9b9f88,0x838973,M.SMOOTH]]){m.push().T(s*W,0,z+.44).RY(-s*PI/2);const q=sv(0,1.3,z+.44)*.95,k=v=>hex(v).map(e=>e*q);const b=(mm,cc,...a)=>{m.set(mm,k(cc));m.box(...a,'xXyYzZ',.4)};b(mt,d,-.56,0,0,-.44,2.32,.05);b(mt,d,.44,0,0,.56,2.32,.05);b(mt,d,-.60,2.2,0,.60,2.36,.065);b(mt,c,-.44,.01,0,.44,2.2,.016);for(const[x0,y0,x1,y1]of[[-.35,.14,-.05,.86],[.05,.14,.35,.86],[-.35,1.02,.35,1.3],[-.35,1.45,-.05,2.08],[.05,1.45,.35,2.08]]){b(mt,d,x0,y0,.016,x1,y1,.024);b(mt,c,x0+.03,y0+.03,.02,x1-.03,y1-.03,.028)}m.set(M.GLOSS,k(0xefebe0));m.sphere(-.37,1.03,.07,.027,10);m.set(M.METAL,k(0x3a3632));m.tube([[0,1.62,.02],[0,1.63,.13]],.008,6);m.pop()}
  m.set(M.SMOOTH,0x141416);m.tube([[0,H,1.6],[0,2.72,1.6]],.004,4);m.cyl(0,2.66,1.6,.018,.07,8);m.set(M.EMIT,0xffdfae,.62);m.sphere(0,2.62,1.6,.036,10,.048)});
 // в конце коридора всегда одна и та же кухня
 P.mesh('kon',(m,M)=>{const W=.61,H=3.2,b=(c,mt,x0,y0,z0,x1,y1,z1,f='xXyYzZ')=>{m.set(mt,c);m.box(x0,y0,z0,x1,y1,z1,f,.4)};b(0x8a6a46,M.PLASTER,-W,0,0,-.46,H,.02);b(0x8a6a46,M.PLASTER,.46,0,0,W,H,.02);b(0x8a6a46,M.PLASTER,-.46,2.3,0,.46,H,.02);b(0xe8e2d2,M.SMOOTH,-.54,0,-.03,-.46,2.38,.03);b(0xe8e2d2,M.SMOOTH,.46,0,-.03,.54,2.38,.03);b(0xe8e2d2,M.SMOOTH,-.54,2.3,-.03,.54,2.38,.03);
  m.set(M.EMIT,0xffe3b4,.44);m.quad([.8,0,1.5],[-1.6,0,0],[0,2.6,0],1);m.set(M.EMIT,0xffd9a4,.30);m.quad([.46,0,1.5],[0,0,-1.5],[0,2.3,0],1);m.quad([-.46,0,0],[0,0,1.5],[0,2.3,0],1);m.set(M.WOOD,0xa88a68);m.quad([-.46,.004,1.5],[.92,0,0],[0,0,-1.5],.4);
  b(0x12100f,M.SMOOTH,-.46,0,1.0,.46,.80,1.5);b(0x1c1a18,M.METAL,-.46,.80,.97,.46,.835,1.5);for(let i=0;i<4;i++)for(let j=0;j<3;j++)if(i%3!==1)b(0xeceae2,M.GLOSS,-.40+i*.21,.10+j*.21,.988,-.22+i*.21,.29+j*.21,1.0,'z');m.set(M.METAL,0x8f8f8c);m.push().T(-.18,.835,1.2);m.lathe([[0,0],[.085,0],[.098,.02],[.095,.07],[.06,.115],[0,.127]],14);m.pop();m.set(M.GLOSS,0xf2efe6);m.push().T(.16,.84,1.12);m.lathe([[0,.002],[.05,.004],[.085,.022]],16);m.pop();m.set(M.SMOOTH,0xb8322c);m.sphere(.16,.86,1.12,.035,8,.02)});
 P.mesh('zad',(m,M)=>{m.set(M.SMOOTH,0x15100c);m.quad([-.61,0,0],[1.22,0,0],[0,3.2,0],1)});
 for(const r of P.rooms)r.seeS?.add('son');
 const SX=-20,SZ=9.26,SY=FL+60,SN={on:0,st:0,s:0,v:0,E:9,t:0,up:0,stop:0,max:0},so={room:'son',on:false},SEG=[];for(let i=0;i<17;i++)SEG.push(pr('seg',SX,SZ,SY,270,so));const KON=pr('kon',SX,SZ,SY,270,so),ZAD=pr('zad',SX,SZ,SY,270,so),T0=[-16.25,9.24],TK=pr('trik',...T0,FL,262,{room:'kor'}),KL=pr('kole',...T0,FL+.19,262,{room:'kor'});
 for(const q of[...SEG,KON,ZAD,TK,KL])q.far=1e6;
 const trik=(X,Z,y,d,rx)=>{const a=ry(d);put(TK,X,Z,y,d);put(KL,X+sin(a)*.31,Z+cos(a)*.31,y+.19,d);KL.rx=rx};trik(...T0,FL,262,0);
 P.spot(T(T0[0]+.35,T0[1]),1.3,'Сесть на велосипед',()=>{const S=SN;S.st=1;S.w=0;S.to=T(-17.4,9.26);S.dir=D(270.3);P.move(S.to[0],S.to[1],FL,S.dir)},{y:FL,when:()=>!SN.on&&!SN.st,pr:.1});
 P.frame(dt=>{const S=SN,e=P.me;
  // экран погас, гостя поставили на место: пора засыпать
  if(S.st===1){S.w+=dt;if(hypot(e.x-S.to[0],e.z-S.to[1])<.25&&abs(ang(e.dir-S.dir))<.06){Object.assign(S,{st:0,on:1,s:0,v:0,E:8,t:0,up:0,stop:0,max:0,far:0});TK.mr=KL.mr='son';P.line('Велосипед','Педали крутятся сами. До кухни недалеко.')}else if(S.w>4)S.st=0;if(!S.on)return}
  if(!S.on)return;S.t+=dt;
  if(S.st===2){if(!e.sit&&hypot(e.x-S.to[0],e.z-S.to[1])<1.3){S.on=S.st=0;for(const q of[...SEG,KON,ZAD])q.on=false;TK.mr=KL.mr='kuh';trik(-26.75,17.15,FL,205,0);P.toast('Кухня',S.max>30?'Ехали долго, а она рядом':'Конфеты на плите');return}}
  if(e.sit)S.up=0;else if(S.t>.4){S.stop=1;S.up+=dt;if(S.up>.5&&S.st!==2){S.on=0;for(const q of[...SEG,KON,ZAD])q.on=false;TK.mr=KL.mr='kor';trik(...T0,FL,262,0);P.line('Велосипед','Вы проснулись. Коридор обычной длины.');return}}
  const go=!S.stop&&S.t<10.5;S.v+=((go?4.6:0)-S.v)*(1-exp(-dt*(go?.42:1.6)));S.s+=S.v*dt;
  const E=go||S.v>.35?8+S.v*8.6:2.1;S.E+=(E-S.E)*(1-exp(-dt*(E>S.E?.9:1.9)));S.max=max(S.max,S.E);if(S.max>27&&!S.far){S.far=1;P.line('Коридор','Кухня стала дальше.')}
  if((S.ti=(S.ti??0)-dt)<0&&S.v>.3){S.ti=.95/S.v;ton(1250,.10,{f2:880,v:.014,type:'triangle'});nois(.05,{f:300,q:2,v:.05})}
  if(!S.st&&S.E<2.6&&!go){S.st=2;S.to=T(-25.75,16.75);P.move(S.to[0],S.to[1],FL,D(186))}
  const m=S.s%SG;SEG.forEach((q,i)=>{const z=(i-1)*SG-m;q.on=z<S.E+.02;q.x=T(SX-z,SZ)[0];q.z=T(SX-z,SZ)[1]});for(const[q,z]of[[KON,S.E],[ZAD,-m-.02]]){q.on=true;put(q,SX-z,SZ,SY)}
  const sw=.012*sin(S.s*4.8)*min(1,S.v);trik(SX-.27,SZ,SY,270,S.s/.19);TK.rz=KL.rz=sw*.6;const[x,z]=T(SX+.02,SZ+sw);P.sit(x,z,SY+.20+.006*abs(sin(S.s*4.8)))});
 // блюдце с конфетами на плите; возьмёшь одну, и рояль вдалеке берёт несколько нот
 for(let n=0;n<=5;n++)P.mesh('blud'+n,(m,M)=>{m.set(M.GLOSS,0xf0ede4);m.lathe([[0,.004],[.045,.004],[.075,.016],[.088,.022],[.086,.026],[.045,.010],[0,.009]].slice(0,4),22);m.lathe([[.088,.022],[.072,.017],[.045,.009],[0,.008]],22);for(let i=0;i<n;i++){const a=i*2.4,r=i?.033:0;m.push().T(cos(a)*r,.020,sin(a)*r).RY(a*1.7);m.set(M.SMOOTH,[0xb8322c,0x2f5f8a,0xd9a12c,0x3f7a4c,0xb8322c][i]);m.box(-.015,-.008,-.009,.015,.008,.009,'xXyYzZ',1);m.set(M.SMOOTH,0xe9d9a8);for(const s of[-1,1])m.box(s>0?.015:-.027,-.007,-.0015,s>0?.027:-.015,.007,.0015,'xXyYzZ',1);m.pop()}});
 const BL={n:5,q:pr('blud5',-25.64,17.84,FL+.836,0,{room:'kuh'})},FR=[[4,2,0,4],[7,5,4,2],[0,2,4,7],[9,7,5,4],[4,2,1,0]];
 P.spot(T(-25.66,17.70),1.45,()=>BL.n?'Взять конфету':'Блюдце пустое',()=>{if(!BL.n){P.line('Блюдце','Пустое. Рояль тоже молчит.');return}BL.n--;BL.q.k=P.id+':blud'+BL.n;nois(.18,{f:5200,q:2,v:.05});const f=FR[BL.n];f.forEach((k,i)=>royal(nota(k),.9+i*.34,.05));P.line('Конфета',['Последняя. Рояль доиграл до конца.','Далеко в гостиной ответил рояль.','Рояль подумал и согласился.','Рояль знает, сколько вы взяли.','Далеко в гостиной рояль сам взял четыре ноты.'][BL.n])},{y:FL,pr:.2});

 // ─── старушка с подушкой в доме напротив ───
 P.mesh('nisha',(m,M)=>{m.set(M.SMOOTH,0x15110e);m.quad([-.56,0,0],[1.12,0,0],[0,2.0,0],1);m.set(M.EMIT,0xffb765,.05);m.quad([-.56,1.05,.004],[1.12,0,0],[0,.9,0],1);m.set(M.SMOOTH,0xd9d6cc);m.box(-.64,-.04,0,-.56,2.08,.10,'xXyYZ',.6);m.box(.56,-.04,0,.64,2.08,.10,'xXyYZ',.6);m.box(-.64,2.0,0,.64,2.08,.10,'xXyYZ',.6);m.set(M.TIN,0x9aa09c);m.box(-.70,-.09,0,.70,-.03,.22,'xXyYZ',.6)});
 P.mesh('ram',(m,M)=>{m.set(M.SMOOTH,0xd9d6cc);for(const[a,b,c,d]of[[0,0,.05,1.98],[.51,0,.56,1.98],[.05,0,.51,.06],[.05,1.92,.51,1.98],[.05,1.36,.51,1.40]])m.box(a,b,-.02,c,d,.02,'xXyYzZ',.6);m.set(M.GLOSS,0x39444a);m.quad([.05,.06,0],[.46,0,0],[0,1.86,0],1);m.quad([.51,.06,-.001],[-.46,0,0],[0,1.86,0],1)});
 for(let k=0;k<2;k++)P.mesh('bab'+k,(m,M)=>{m.set(M.SMOOTH,0x5d3a4c);m.push();m.S(1,1,.62);m.lathe([[.27,-.12],[.27,.12],[.25,.30],[.20,.46],[.10,.55],[.05,.58]],16);m.pop();m.set(M.SMOOTH,0x8f7a86);for(let i=0;i<26;i++){const a=i*2.4,y=-.05+i*.021,r=.262-.10*ss(.3,.6,y);m.push().T(sin(a)*r,y,cos(a)*r*.62).RY(a);m.quad([-.013,-.013,.004],[.026,0,0],[0,.026,0],1);m.pop()}
  m.set(M.SKIN,0xd9ab90);m.sphere(0,.71,.03,.098,14,.118);m.set(M.SMOOTH,0xefe9da);m.push().T(0,.735,-.012);m.S(1,1.05,1);m.sphere(0,0,0,.118,14);m.pop();m.push().T(0,.60,.085).RZ(PI/4);m.box(-.03,-.03,-.015,.03,.03,.015,'xXyYzZ',1);m.pop();m.set(M.SMOOTH,0x4a3a32);for(const s of[-1,1])m.sphere(s*.036,.725,.122,.009,6);m.set(M.SKIN,0xcf9a80);m.sphere(0,.695,.132,.018,7);
  const y=k?.62:.30;for(const s of[-1,1]){m.set(M.SMOOTH,0x5d3a4c);m.tube([[s*.20,.46,.02],[s*.33,k?.50:.30,.13],[s*.30,(y+.4)/2,.24]],t=>.058-.012*t,8);m.set(M.SKIN,0xd9ab90);m.tube([[s*.30,(y+.4)/2,.24],[s*.27,y,.36]],.036,8);m.sphere(s*.27,y,.37,.045,8)}});
 P.mesh('podu',(m,M)=>{m.set(M.SMOOTH,0xf3f1ea);m.push();m.S(1.75,1.15,.55);m.sphere(0,0,0,.20,16);m.pop();for(const s of[-1,1])for(const e of[-1,1])m.sphere(s*.27,e*.15,0,.055,8);m.set(M.SMOOTH,0x8aa0b8);for(let i=0;i<5;i++)m.box(-.22+i*.105,-.14,.095,-.205+i*.105,.14,.108,'Z',1)});
 P.mesh('pero',(m,M)=>{m.set(M.SMOOTH,0xf6f4ee);const n=6,P0=[];for(let i=0;i<=n;i++){const u=i/n;P0.push([.017*sin(PI*min(1,u*1.12+.03))**.7,.016*u*u,(u-.5)*.082])}for(const e of[1,-1]){const s=m.n;for(const[w,y,z]of P0)for(const x of[-1,0,1])m.v(x*w,y+abs(x)*.006,z,0,e,0,0,0);for(let i=0;i<n;i++)for(let j=0;j<2;j++){const v=s+i*3+j;if(e>0){m.tri(v,v+3,v+4);m.tri(v,v+4,v+1)}else{m.tri(v,v+4,v+3);m.tri(v,v+1,v+4)}}}});
 const BZ=-15.33,OK=[-12.05,-9.15],YB=[12.24,8.95],BB=[0,1].map(()=>{const o={room:null,floor:0,on:false};return{a:pr('nisha',-12.05,BZ,YB[0],180,o),l:pr('ram',-12.05,BZ,YB[0],180,o),r:pr('ram',-12.05,BZ,YB[0],180,o),b:pr('bab0',-12.05,BZ,YB[0],180,o),p:pr('podu',-12.05,BZ,YB[0],180,o)}});
 const PE=[];for(let i=0;i<34;i++){const q=pr('pero',-12,-15,13,R()*360,{room:null,floor:0,on:false});q.far=80;PE.push({q,t:-1})}
 const BA={n:0,t:-1,see:0,out:9,k:0,hit:0},BK=['a','l','r','b','p'];
 const pero=(X,Y)=>{const p=PE.find(e=>e.t<0);if(!p)return;const lid=R()<.55,w=R()<.62?-13.22:-10.94;let ex,ez,ey;if(lid){const a=(R()-.5)*.95,c=.42+R()*.85;ex=-11.705+a*.817+c*.576;ez=1.94-a*.576+c*.817;ey=FL+1.012}else{ex=w+(R()-.5)*3;ez=1.9+R()*3.6;ey=FL+.008}
  Object.assign(p,{t:0,T:7+R()*5,a:[X+(R()-.5)*.6,Y+.5+R()*.3,BZ+.5],b:[w+(R()-.5)*.75,FL+1.45+R()*1.2,.42],c:[ex,ey,ez],f:R()*9,w:.10+R()*.22,sp:60+R()*120});p.q.on=true;p.q.mr=undefined};
 P.frame((dt,t)=>{const B=BA,sx=G.X+(-12.05-G.X)*(G.Z-.25)/(G.Z-BZ),near=G.r==='gost'&&off(-12.05,BZ)<38&&[-15.3,-13.22,-10.94].some(w=>abs(sx-w)<.46);
  if(B.t<0){if(near&&B.out>4){B.see+=dt;if(B.see>1.1){B.n++;B.t=0;B.see=B.hit=0}}else B.see=0;if(!near)B.out+=dt}
  else{B.t+=dt;const u=B.t,n=(B.n-1)%3,W=n===2?[[OK[0],YB[0]],[OK[1],YB[0]]]:[[OK[0],YB[n]]],op=108*ss(0,1.1,u)*(1-ss(11.4,12.4,u));
   BB.forEach((b,i)=>{const w=W[i];for(const k of BK)b[k].on=!!w&&u<12.6;if(!w)return;const[X,Y]=w,ph=(u-2.2)*1.55-i*.5,hit=u>2.2&&u<10.4,c=hit?ph-floor(ph):.5,up=hit?(c<.55?ss(0,.55,c):1-ss(.55,.68,c)):.2,ln=.05+.14*ss(1.0,1.9,u)*(1-ss(10.6,11.3,u));
    put(b.a,X,BZ,Y,180);put(b.l,X-.56,BZ+.34,Y+.01,180+op);put(b.r,X+.56,BZ+.335,Y+.01,0-op);put(b.b,X,BZ+ln+.02,Y+.04-.02*up,180);b.b.k=P.id+':bab'+(up>.5?1:0);b.b.rz=.03*sin(u*2.4+i);put(b.p,X,BZ+ln+.44,Y+.26+.36*up,180+10*sin(u*3));b.p.rz=.25*sin(u*2.1+i);
    if(hit&&floor(ph)!==b.h&&c>.6){b.h=floor(ph);nois(.16,{f:210,q:.9,v:.05});for(let k=0;k<(W.length>1?3:4);k++)pero(X,Y)}});
   if(u>12.6){B.t=-1;B.out=0;if(B.n===1)P.line('Окно напротив','Подушку выбили. Перья остались вам.')}}
  for(const p of PE){if(p.t<0||p.t>=p.T)continue;p.t=min(p.T,p.t+dt);const s=p.t/p.T,k=.62,A=s<k?p.a:p.b,C=s<k?p.b:p.c,e=s<k?s/k:(s-k)/(1-k),l=1-ss(.93,1,s),g=s<k?e:e*e*.35+e*.65,sw=sin(p.t*2.1+p.f)*p.w*l*(s<.05?0:1);const Z=lp(A[2],C[2],s<k?e:1-(1-e)**1.5),Y=lp(A[1],C[1],g)+(s<k?.9*sin(e*PI)*(p.w*3):0)+.05*l*cos(p.t*4.2+p.f);put(p.q,lp(A[0],C[0],e)+sw,Z,max(Y,s>.9?p.c[1]:0),p.f*40+p.sp*p.t*.25);p.q.rx=.5*sin(p.t*2.1+p.f+1)*l;p.q.rz=.6*cos(p.t*1.7+p.f)*l;p.q.mr=Z>.4?'gost':undefined}});

 // ─── левая ладонь: краска расходится по стене, на двери повисает перчатка ───
 P.mesh('pyat',(m,M)=>{m.set(M.SMOOTH,0xc98795);kraska(m,PYATNA.roz,.62,1.10,62,74)});
 for(let k=0;k<3;k++)P.mesh('perc'+k,(m,M)=>{m.set(M.METAL,0x4a4540);m.push().T(0,.02,0).RX(PI/2);m.lathe([[.008,0],[.008,.13],[.021,.13],[.021,.139],[0,.139]],10);m.pop();const g=k*.62;m.set(M.LEATHER,0x17161a);m.push().T(0,0,.085).RX(PI);m.box(-.036,.0,-.012,.036,.055,.012,'xXyYzZ',1);m.box(-.043,.055,-.014,.043,.135,.014,'xXyYzZ',1);for(let i=0;i<4;i++){const l=[.052,.064,.060,.046][i];m.push().T(-.032+i*.0213,.135,0).RX(-g);m.rbox(-.0092,0,-.010,.0092,l*.55,.010,.004,1);m.T(0,l*.55,0).RX(-g*1.2);m.rbox(-.0088,0,-.0095,.0088,l*.5,.0095,.004,1);m.pop()}m.push().T(.043,.075,0).RZ(-.75+g*.3);m.rbox(-.010,0,-.010,.010,.062,.010,.004,1);m.pop();m.pop()});
 const SLX=z=>-22.55-.3695*(z-.74),LAD={t:-1,L:[]},PQ=pr('perc0',-23,8,FL+1.5,0,{room:'vved',on:false});
 for(let i=0;i<13;i++){const w=i<9,z=w?3.3+((i*2.37)%1)*4.2:0,X=w?SLX(z):-25.0+((i*.61)%1)*1.7,h=.7+((i*.733)%1)*2.1,n=w?110.3:0;LAD.L.push({q:pr('pyat',X+(w?.9379*.011:0),(w?z:8.04)+(w?.3469*.011:-.011),FL+h,n,{room:'vved',on:false,s:.01}),d:.3+hypot(w?z-5.3:3,h-1.4)*.75,s:.75+((i*.41)%1)*.8,r:((i*.27)%1)*TAU})}
 P.spot(T(SLX(5.3)+.25,5.36),1.45,'Приложить ладонь',()=>P.ask('Отпечаток',['На стене чья-то левая ладонь, розовая. Какую приложить?',[
  ['Левую',null,()=>{LAD.t=0;ton(190,1.6,{f2:330,v:.05,a:.3});P.line('Отпечаток','Сошлось. Стену, кажется, красили вручную.')}],
  ['Правую',null,()=>P.line('Отпечаток','Не сошлось: большой палец с другой стороны.')]]],T(SLX(5.3),5.3)),{y:FL,pr:.15,when:()=>LAD.t<0});
 P.frame((dt,t)=>{const L=LAD;if(L.t<0)return;L.t+=dt;const u=L.t,e=DV[0],a=ry(e.b-e.a);PQ.on=u>1&&u<14;if(PQ.on){const x=.46,z=-.022;put(PQ,e.X+x*cos(a)+z*sin(a),e.Z-x*sin(a)+z*cos(a),FL+1.62,e.b-e.a+180);PQ.k=P.id+':perc'+[0,0,1,2,2,1][floor(t*2.2)%6]}
  for(const p of L.L){const g=ss(p.d,p.d+2.2,u)*(1-ss(11.5,14,u));p.q.on=g>.01;p.q.s=max(.01,g*p.s);p.q.rz=p.r}if(u>14.2){L.t=-1;for(const p of L.L)p.q.on=false}});

 // ─── собаки бегут по стене лестницы вровень с гостем ───
 for(const[k,n]of[['pes0','sob1'],['pes1','sob2']])for(const f of[0,1])P.mesh(k+f,(m,M)=>{const s=f?-1:1,K=1.12/384,Q=([x,y])=>[(x-192)*K*s,(256-y)*K];m.set(M.SMOOTH,0x4a2a13);const L=(p,w,z,close)=>{const N=p.length,g=i=>p[close?(i+N)%N:min(N-1,max(0,i))],q=[];for(let i=0;i<(close?N:N-1);i++){const[a,b,c,d]=[g(i-1),g(i),g(i+1),g(i+2)];for(let t=0;t<5;t++){const u=t/5;q.push(Q([0,1].map(e=>.5*(2*b[e]+(c[e]-a[e])*u+(2*a[e]-5*b[e]+4*c[e]-d[e])*u*u+(3*b[e]-a[e]-3*c[e]+d[e])*u*u*u))))}}if(!close)q.push(Q(p[N-1]));const n=q.length,v0=m.n;for(let i=0;i<n;i++){const a=q[close?(i+n-1)%n:max(0,i-1)],b=q[close?(i+1)%n:min(n-1,i+1)],l=hypot(b[0]-a[0],b[1]-a[1])||1,e=w*(1+.22*sin(i*1.7)+.12*sin(i*.6)),x=-(b[1]-a[1])/l*e,y=(b[0]-a[0])/l*e;m.v(q[i][0]+x,q[i][1]+y,z,0,0,1,0,0);m.v(q[i][0]-x,q[i][1]-y,z,0,0,1,0,0)}for(let i=0;i<(close?n:n-1);i++){const A=v0+i*2,B=v0+(i+1)%n*2;m.tri(A,A+1,B+1);m.tri(A,B+1,B)}};
  L(SOB[k==='pes0'?0:1],.0085,0,1);if(k==='pes0'){L([[318,77],[321,81]],.012,.001);L([[343,86],[353,84]],.013,.001);L([[326,100],[318,96],[306,98]],.005,.001);for(let i=0;i<14;i++)L([[130+i*9,104+i%3*5],[126+i*9,128-i%4*4]],.0036,0)}else{L([[268,63],[271,67]],.012,.001);L([[299,68],[309,68]],.014,.001);for(const[x,y,r]of[[150,118,16],[200,126,12],[108,116,9]]){const c=m.n;m.v(...Q([x,y]),0,0,0,1,0,0);for(let i=0;i<=11;i++){const a=(i%11)/11*TAU,e=r*(1+.16*sin(a*3+x));m.v(...Q([x+cos(a)*e,y+sin(a)*e]),0,0,0,1,0,0)}for(let i=0;i<11;i++)s>0?m.tri(c,c+2+i,c+1+i):m.tri(c,c+1+i,c+2+i)}}});
 const FI=9.85*PI/180,TRD=(5.92-1.81)/12,FLT=[[1,.15,14,.164,4.11/14],[0,2.447,8,.164,TRD],[1,3.76,12,.17375,TRD],[0,5.845,12,.17375,TRD],[1,7.93,12,.17375,TRD],[0,10.015,12,.17375,TRD]],LVL=[.15,2.447,3.76,5.845,7.93,10.015,FL];
 const pol2=(s,sd,y)=>{const o=[];if(s<1.81)for(const v of[.15,2.447,5.845,10.015])o.push(v);else if(s>5.92||sd===0&&s>1.81+8*TRD&&y<4.6)for(const v of[.15,3.76,7.93,FL])o.push(v);for(const[n,y0,c,r,w]of FLT){if(n!==sd)continue;const k=n?(5.92-s)/w:(s-1.81)/w;if(k>=0&&k<=c)o.push(y0+k*r)}let b=y;let d=9;for(const v of o)if(abs(v-y)<d){d=abs(v-y);b=v}return b};
 const DG=[0,1].map(i=>({q:pr('pes'+i+'0',-24,19,3,190,{room:'les',floor:.15,on:false}),s:3,sd:1,y:.15,rz:0,v:0,up:1,h:0})),PS={sd:-1,s:0,up:1,y:0,j:0};
 const DS=P.spot(T(-26,19.6),2.1,'Погладить собаку',()=>{ton(330,.10,{f2:170,v:.12,type:'square'});nois(.09,{f:700,q:1.2,v:.14});PS.j=1;PS.pet=(PS.pet??0)+1;P.line('Собака',PS.pet%3===1?'На пальцах остался коричневый мел.':PS.pet%3===2?'Гавкнула в сторону пятьдесят девятой ступени.':'Обе сделали вид, что они нарисованы.')},{y:3.76,when:()=>DG[0].q.on&&abs(DG[0].v)<.25&&abs(DG[0].y-G.y)<1.2});
 P.frame((dt,t)=>{const on=G.r==='les';for(const d of DG)d.q.on=on;if(!on){PS.sd=-1;return}const dx=G.X+21.82,dz=G.Z-21.74,s=-dx*cos(FI)-dz*sin(FI),n=dx*sin(FI)-dz*cos(FI),sd=n>1.095?1:0;
  if(PS.sd<0||PS.sd!==sd&&(PS.w=(PS.w??0)+dt)>.25){PS.sd=sd;PS.w=0;PS.s=s;DG.forEach((d,i)=>{d.sd=sd;d.s=s+(i?.35:1.5)*(sd?-1:1)*PS.up;d.y=G.y})}if(PS.sd===sd)PS.w=0;
  const vy=(G.y-PS.y)/max(dt,.001);if(abs(vy)>.12&&abs(vy)<6)PS.up=vy>0?1:-1;PS.y=G.y;PS.j=max(0,PS.j-dt*1.6);const wd=(PS.sd?-1:1)*PS.up;/* куда по s: на северном марше вверх = к окну */
  DG.forEach((d,i)=>{const g=i?wd<0?min(6.9,max(1.9,s-.35)):max(.75,min(5.75,s+.35)):min(6.9,max(.75,s+wd*1.5)),e=g-d.s,v=max(-3.4,min(3.4,e*3.2));d.v+=(v-d.v)*(1-exp(-dt*7));d.s+=d.v*dt;const y=pol2(d.s,d.sd,d.y+(G.y-d.y)*.0+0);d.y=abs(y-G.y)<1.9?y:pol2(d.s,d.sd,G.y);const a=pol2(d.s-.28,d.sd,d.y),b=pol2(d.s+.28,d.sd,d.y),sl=atan2((b-a)*(d.sd?-1:1),.56);d.rz+=((abs(sl)<.75?sl:0)-d.rz)*(1-exp(-dt*8));d.h+=(d.y-d.h)*(1-exp(-dt*12));if(abs(d.y-d.h)>1)d.h=d.y;
   const r=min(1,abs(d.v)/1.2),nn=d.sd?2.187-.014:.014,X=-21.82-d.s*cos(FI)+nn*sin(FI),Z=21.74-d.s*sin(FI)-nn*cos(FI),jp=.20*sin(PS.j*PI)*(i?0:1);put(d.q,X,Z,d.h+.42+r*.07*abs(sin(t*9+i*1.7))+jp,d.sd?189.85:9.85);d.q.rz=d.rz+r*.07*sin(t*9+i*1.7);const fl=(d.v*(d.sd?-1:1)<-.15)?1:(d.v*(d.sd?-1:1)>.15)?0:d.f??0;d.f=fl;d.q.k=P.id+':pes'+i+fl;if(!i){DS.x=7000+T(X,Z)[0];DS.z=T(X,Z)[1];DS.y=G.y}})});

 // ─── мелочи ───
 // дважды два
 const DD={n:0};P.spot(T(-24.55,8.42),1.35,()=>DD.n?'Ещё раз «2»':'Нажать «2»',()=>{ton(DD.n?520:390,.09,{v:.05,type:'square'});if(DD.n^=1)return;SH.shake=2.4;for(let i=0;i<5;i++){nois(.09,{f:140,q:2.4,v:.30,dl:.7+i*.42});ton(75,.12,{v:.16,dl:.7+i*.42})}P.line('Дважды два','Где-то в дальней комнате шкаф стукнул пять раз.')},{y:FL});
 // рояль играет упражнение, пока никто не смотрит
 const RY={w:14,q:[],v:0};
 P.spot(T(-12.12,1.42),1.35,'Сыграть на рояле',()=>{
  RY.q=[];RY.w=50;
  P.piano(n=>royal(n,0,.115),()=>{const b=floor(R()*5);royal(nota(b),0,.13);[2,4,3,1,0].forEach((k,i)=>royal(nota(b+k),1.1+i*.27,.10));P.line('Рояль','Вы взяли одну ноту. Остальные он взял сам.')})
 },{y:FL,pr:.3});
 P.frame(dt=>{const S=RY,k=G.y>FL-1?vol(-11.7,1.9,4.5)*.16:0;if(G.r==='gost'){if(S.q.length){S.q=[];royal(0,0,.09);S.w=50}return}if(['stol','per','dev','kor'].includes(G.r)){S.w-=dt;if(S.w<0){S.w=46+R()*30;S.t=0;for(let i=0;i<9;i++)[0,2,3,4,5,4,3,2].forEach((a,j)=>S.q.push([(i*8+j)*.17,nota(i+a-7)]))}}
  if(S.q.length){S.t+=dt;while(S.q.length&&S.q[0][0]<=S.t){const q=S.q.shift();if(k>.006)royal(q[1],0,k)}}});
 // под плашкой паркета живёт оловянный солдатик
 P.mesh('plash',(m,M)=>{m.set(M.WOOD,0x9c8e74);m.box(-.04,0,0,.04,.016,.31,'xXyYzZ',.4)});
 P.mesh('sold',(m,M)=>{const b=(c,...a)=>{m.set(M.SMOOTH,c);m.box(...a,'xXyYzZ',1)};b(0x3f4a3a,-.028,0,-.02,.028,.006,.02);for(const s of[-1,1])b(0x2a3a5c,s*.010-.007,.006,-.007,s*.010+.007,.055,.007);b(0x9c2a24,-.018,.055,-.010,.018,.098,.010);b(0xe9e4d6,-.0185,.066,-.0105,.0185,.070,.0105);b(0x9c2a24,-.026,.058,-.006,-.018,.096,.006);m.set(M.SMOOTH,0xdcb094);m.sphere(0,.108,0,.0105,8);m.set(M.SMOOTH,0x17171a);m.cyl(0,.113,0,.0105,.024,10,.0115);m.set(M.GLOSS,0xc9a14a);m.box(-.004,.119,.010,.004,.128,.0125,'xXyYZ',1);m.set(M.METAL,0x6a6460);m.tube([[-.024,.056,.010],[-.024,.142,.002]],.0022,5)});
 P.mesh('soru',(m,M)=>{m.set(M.SMOOTH,0x9c2a24);m.tube([[0,0,0],[.016,.012,.004]],.0052,6);m.tube([[.016,.012,.004],[.0,.030,.012]],.0045,6);m.set(M.SMOOTH,0xdcb094);m.sphere(-.002,.032,.013,.0055,6)});
 const SO={t:-1,p:pr('plash',-24.2,6.62,FL+.006,180,{room:'vved'}),b:pr('sold',-24.2,6.78,FL-.2,0,{room:'vved',on:false}),r:pr('soru',-24.2,6.78,FL-.2,0,{room:'vved',on:false})};
 P.spot(T(-24.2,6.9),1.15,'Плашка качается',()=>{SO.t=0;skrip(-24.2,6.8,520,.05)},{y:FL,when:()=>SO.t<0});
 P.frame(dt=>{const S=SO;if(S.t<0)return;const p=S.t;S.t+=dt;const u=S.t,a=ss(.1,.8,u)*(1-ss(6.4,7.2,u)),h=ss(.7,1.6,u)*(1-ss(5.5,6.3,u)),d=atan2(G.X+24.2,-(G.Z-6.78))*180/PI;S.p.rx=-1.15*a;S.b.on=S.r.on=h>.01;put(S.b,-24.2,6.78,FL-.15+.155*h,d);const c=ry(d);put(S.r,-24.2+.018*cos(c),6.78-.018*sin(c),FL-.15+.155*h+.088,d);S.r.rz=1.9*(1-ss(1.9,2.2,u)*(1-ss(5.0,5.3,u)))*-1;if(p<1.8&&u>=1.8){[[523,.12],[659,.12],[784,.34]].forEach(([f,l],i)=>ton(f,l,{v:.045,a:.01,type:'square',dl:i*.15}));P.line('Оловянный солдатик','Доложил и спустился обратно.')}if(u>7.4)S.t=-1});
 // отметки роста на зелёной двери: последняя всегда вровень с глазами
 P.mesh('metka',(m,M)=>{m.set(M.SMOOTH,0x8f1d18);m.quad([-.05,0,0],[.10,0,0],[0,.005,0],1);m.quad([.056,.006,0],[.024,.003,0],[0,.004,0],1);m.quad([.056,-.006,0],[.016,-.002,0],[0,.004,0],1)});
 const RO={n:P.store.get('rost',0),q:[]};P.spot(T(-18.55,14.72),1.2,'Встать к отметкам',()=>{const n=RO.n++;P.store.set('rost',RO.n);nois(.22,{f:3800,q:1.4,v:.05});const a=ry(180)-atan2(.13,.57);const q=RO.q[n%3]??=pr('metka',-18.42,15.02,FL+1.6,0,{room:'spal'});put(q,-18.52+.03*(n%3),15.03,FL+1.60+[0,.002,-.001][n%3],-13);P.line('Отметка',['Новая чёрточка ровно на уровне глаз. Карандаша вы не брали.','С прошлого раза вы подросли на два миллиметра. В остальном без изменений.','Сегодня на миллиметр меньше. К вечеру бывает.'][n%3])},{y:FL});
 // окошко из ванной в людскую: там кто-то смотрит в такое же
 P.mesh('oknv',(m,M)=>{m.set(M.EMIT,0xffd59a,.34);m.quad([-.275,2.2,.01],[.55,0,0],[0,.65,0],1);m.set(M.WOOD,0xa8602c);for(const[a,b,c,d]of[[-.335,2.14,-.275,2.91],[.275,2.14,.335,2.91],[-.275,2.85,.275,2.91],[-.275,2.14,.275,2.2],[-.275,2.51,.275,2.54]])m.box(a,b,0,c,d,.04,'xXyYZ',.4)});
 const OW=pr('oknv',-23.02,10.15,FL,180,{room:'lud'}),ON=who(-23.02,10.86,{y:FL+.80,dir:0,room:'lud',g:'m',look:{h:'m07',b:'m07',top:0x2c2f36,bot:0x26262a,hair:0x2a221c},quiet:2}),OV={t:-1};
 P.spot(T(-23.02,12.98),1.25,'Заглянуть в окошко',()=>{const[x,z]=T(-23.02,13.02);OV.t=0;OV.y=ON.yaw;OW.on=true;const a=T(-23.02,10.2),e=P.me;P.look(a,e.y+1.64-.09*hypot(a[0]-e.x,a[1]-e.z));P.sit(x,z,FL+1.94,D(0))},{y:FL,pr:.15});
 P.frame(dt=>{const S=OV;if(S.t<0)return;if(!G.sit){S.t=-1;ON.yaw=S.y;OW.on=true;return}const p=S.t;S.t+=dt;const u=S.t;if(u>4)ON.yaw=S.y-1.25*ss(4,5.6,u);OW.on=u<5.5||u>9;if(u>9)ON.yaw=S.y;if(p<5.5&&u>=5.5){nois(.03,{f:2600,q:3,v:.12});P.line('Окошко','Он почти обернулся, и там погас свет.')}if(u>14)S.t=1});
 // с каждым приездом всё сначала
 P.on('enter',()=>{Object.assign(FISH,{s:0,see:0,go:0,home:0,v:0});RQ.on=true;SV[5].q.on=false;BL.n=5;BL.q.k=P.id+':blud5';for(const p of PE){p.t=-1;p.q.on=false}Object.assign(BA,{t:-1,out:9,see:0});for(const b of BB)for(const k of BK)b[k].on=false;Object.assign(SN,{on:0,st:0});for(const q of[...SEG,KON,ZAD])q.on=false;TK.mr=KL.mr='kor';trik(...T0,FL,262,0);if(SH.ride||SH.on)Object.assign(SH,{ride:null,on:0,off:0,at:0,X:TR[0][0],Z:TR[0][1],d:90})});
}
