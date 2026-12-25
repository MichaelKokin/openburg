// Пасхалки старых улиц: мелочи, ради которых по городу и ходят пешком.
// Всё своё здесь: вещи (eggProps), люди, движение, звук, подсказки. Игра только передаёт сюда свои инструменты (initEggs).
import {M,rng} from './mesh.js';import {STAMPS,HANDS,BARS} from './data.js';import {A} from './atlas.js';import {HEADS} from './cast.js';
const {sin,cos,min,max,abs,hypot,atan2,PI,random,floor}=Math,SW=.14,TAU=PI*2;
const clamp=(x,a,b)=>min(b,max(a,x)),lerp=(a,b,t)=>a+(b-a)*t,ang=a=>((a+PI)%TAU+TAU)%TAU-PI,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},any=a=>a[random()*a.length|0];
STAMPS.push(['golub','Накрошить голубям у Маяковского'],['foto','Снять кого-нибудь на мыльницу'],['solnce','Подставить лицо солнцу'],['zont','Пустить незнакомку под зонт'],['varezh','Повесить чью-то варежку на ворота'],['bomb','Доехать до моста на «шестёрке»']);
HANDS.push(['cam','Мыльница','плёночная, со вспышкой']);

// ── реплики: [голос, текст]. Пока записи нет, губы двигаются по тексту; озвучить можно вместе с talk.js, ключ = имя записи ──
export const SAY={
 e_g0:['f1','Ну вот. А я им полчаса доверие выстраивала.'],e_g1:['m1','Всё, собрание закрыто. Кворума нет.'],e_g2:['f2','Не переживайте. Облетят поэта и вернутся, они тут прописаны.'],e_g3:['m0','Красиво пошли. Как занавес.'],
 e_g4:['f0','Вон тот, хромой, всегда первый. Я зову его Аркадий.'],e_g5:['m1','Булку дали? Правильно. Хлеб у нас чёрный, его они не поймут.'],e_g6:['f1','Осторожно, они запоминают лица. Завтра встретят у парадной.'],e_g7:['m2','А мне, между прочим, никто ни разу не покрошил.'],
 e_f0:['f0','Ой, я моргнула. Давайте ещё раз.'],e_f1:['f1','Это на плёнку? Тогда я не дышу.'],e_f2:['f2','Проявите через полгода, а там я. Сюрприз.'],e_f3:['m0','Сделайте меня повыше. Ну, наклонитесь как-нибудь.'],e_f4:['m1','Опять буду с красными глазами. Мне, говорят, идёт.'],e_f5:['m2','На плёнке все красивые. Даже я и даже ноябрь.'],
 e_fb:['m1','Осторожнее со вспышкой. Половина гостей сегодня на больничном.'],e_fc:['f1','Осторожнее со вспышкой. Половина гостей сегодня на больничном.'],e_fs:['m0','Без вспышки, пожалуйста. Книги спят.'],e_ft:['f0','Без вспышки, пожалуйста. Книги спят.'],
 e_s0:['m2','Не загораживайте. Я тут с марта.'],e_s1:['m2','До трёх солнце тут, потом у аптеки. Я всё рассчитал.'],e_s2:['m2','Ещё минут сорок светит. Не тратьте на разговоры.'],e_s3:['m2','Ушло за угол. Сейчас обойдёт квартал и вернётся.'],
 e_s4:['m2','Солнца? Нет, сорок третий день нет. Я место держу.'],e_s5:['m2','Вы представляйте. Вот тут, на левой щеке.'],e_s6:['m2','Сегодня было. С двенадцати десяти до двенадцати двадцати пяти. Я на работе сидел.'],
 e_u0:['f1','Правда можно? Мне туда же. А вам куда?'],e_u1:['f1','У меня левое плечо сухое, у вас правое. Всё честно.'],e_u2:['f1','Я свой зонт в четверг где-то забыла. Где, не помню. Значит, хороший был четверг.'],e_u3:['f1','Всё, мне сюда. Вы очень сухой человек. В хорошем смысле.'],
 e_ux:['f1','Ну всё. Теперь мы оба местные.'],e_uc:['f1','Э, крышу верните!'],e_ub:['f1','Вам сюда? Ну идите, грейтесь. Я уже почти сухая.'],
 e_v0:['m1','Правильно. На земле никто не заметит, а тут весь район увидит.'],e_v1:['f1','Я так шапку нашла. Через год, но нашла.'],e_v2:['m0','Оставьте на видном месте. Она сама найдётся, у нас всё находится.'],e_v3:['f0','Ой, а я думала, вы её себе. Простите.'],
 e_b0:['m1','Куда едем? Только не в Купчино, я сам из Купчина.'],e_b1:['m1','Двести. Разговор бесплатно.'],e_b2:['m1','Приложение? Я сам приложение. Рукой махнули, я открылся. Двести рублей, до моста.'],e_b3:['m1','Пешком тоже дело. Передумаете, я тут всю ночь.'],
 e_b4:['m1','Сильнее хлопайте. Это же не холодильник.'],e_b5:['m1','Сколько есть, столько и давайте. Мне всё равно в ту сторону.'],e_b6:['m1','Ремня нет. Есть ручка, вот за неё и держитесь.'],e_b7:['m1','Дочка навигатор подарила. Я ему дорогу показываю.'],e_b8:['m1','Сдачи нет. Есть яблоко, с дачи. Берите, мытое.']};

// ── вещи ──
export function eggProps(P,m){
 // лист из точек с двух сторон: крыло, лоскут, бумага. G[i][j] — точки, col(u,v) — цвет
 const sheet=(G,col)=>{const a=G.length,b=G[0].length;for(const s of[1,-1]){const o=m.n;
  for(let i=0;i<a;i++)for(let j=0;j<b;j++){const p=G[i][j],u=G[min(a-1,i+1)][j].map((v,k)=>v-G[max(0,i-1)][j][k]),w=G[i][min(b-1,j+1)].map((v,k)=>v-G[i][max(0,j-1)][k]);
   m.c=col(i/(a-1),j/(b-1));m.v(...p,(u[1]*w[2]-u[2]*w[1])*s,(u[2]*w[0]-u[0]*w[2])*s,(u[0]*w[1]-u[1]*w[0])*s,p[0],p[2])}
  for(let i=0;i<a-1;i++)for(let j=0;j<b-1;j++){const k=o+i*b+j;s>0?(m.tri(k,k+b,k+b+1),m.tri(k,k+b+1,k+1)):(m.tri(k,k+b+1,k+b),m.tri(k,k+1,k+b+1))}}};
 const rgb=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];

 // голубь: тело на лапах (gb), голова на шее (gh) отдельно, чтобы кивала и клевала, и шесть взмахов (gf). Вперёд +z, начало — под лапами
 const GOL=[[0x8b95a3,0xa3acb8,0x23262b,0x3f7566,0x63507a,0x566270],[0x4b525d,0x59626e,0x17191d,0x2c5f52,0x4c3c5e,0x394049],[0xd6d0c6,0x96806f,0x57443a,0xa8998a,0xb7a898,0xcac3b8]];
 const tors=c=>{const z=[-.13,-.105,-.062,-.015,.03,.064,.088],y=[.113,.119,.127,.131,.132,.138,.148],r=[.004,.022,.043,.055,.054,.043,.025];
  m.set(M.SMOOTH,c[0]);m.tube(z.map((q,i)=>[0,y[i],q]),t=>{const k=t*6,i=min(5,k|0);return lerp(r[i],r[i+1],k-i)},14);
  // хвост с тёмной каймой
  m.set(M.SMOOTH,c[0]);m.rbox(-.024,.107,-.205,.024,.116,-.09,.003,1);m.set(M.SMOOTH,c[2]);m.rbox(-.0245,.1065,-.226,.0245,.1165,-.2,.003,1)};
 GOL.forEach((c,v)=>{
  P('gb'+v,()=>{tors(c);for(const s of[-1,1]){
   m.set(M.SMOOTH,c[1]);m.push().T(s*.043,.137,-.022).S(.36,.76,1.95);m.sphere(0,0,0,.052,14);m.pop();
   m.set(M.SMOOTH,c[2]);m.push().T(s*.024,.123,-.13).S(.34,.42,1.9);m.sphere(0,0,0,.028,10);m.pop();
   for(const q of[0,.032])m.tube([[s*.0572,.158,-.046+q],[s*.0618,.138,-.055+q],[s*.0578,.117,-.061+q]],.0038,5);
   m.set(M.SMOOTH,0xb4483a);m.tube([[s*.02,.09,.004],[s*.021,.05,-.004],[s*.022,.006,.004]],.0036,5);
   for(const[a,l]of[[0,.03],[.55,.026],[-.55,.026],[PI,.016]])m.tube([[s*.022,.006,.004],[s*.022+sin(a)*l,.003,.004+cos(a)*l]],.0026,4)}});
  P('gh'+v,()=>{m.set(M.GLOSS,c[3]);m.tube([[0,-.022,-.022],[0,.008,-.002],[0,.034,.012]],t=>lerp(.039,.027,t),12);m.set(M.GLOSS,c[4]);m.tube([[0,.028,.009],[0,.05,.017],[0,.068,.022]],t=>lerp(.0285,.0185,t),12);
   m.set(M.SMOOTH,c[5]);m.push().T(0,.078,.027).S(.88,.95,1.16);m.sphere(0,0,0,.0225,14);m.pop();
   m.set(M.SMOOTH,0xe9e4da);m.sphere(0,.079,.0525,.0052,8);m.set(M.SMOOTH,0x2a2a2c);m.push().T(0,.075,.05).RX(PI/2+.18);m.lathe([[.0056,0],[.0042,.012],[0,.0205]],8);m.pop();
   for(const s of[-1,1]){m.set(M.GLOSS,0xd9641c);m.sphere(s*.0172,.083,.035,.0052,8);m.set(M.GLOSS,0x0a0a0a);m.sphere(s*.0204,.0832,.0358,.0029,8)}});
  // в полёте: начало — середина тела
  for(let f=0;f<6;f++)P('gf'+v+f,()=>{const q=f/6*TAU,a1=.16+.78*cos(q),a2=a1+.5*cos(q-1.1);m.T(0,-.13,0);tors(c);
   m.set(M.GLOSS,c[3]);m.tube([[0,.142,.07],[0,.150,.098]],t=>lerp(.034,.025,t),10);m.set(M.GLOSS,c[4]);m.tube([[0,.149,.094],[0,.155,.12]],t=>lerp(.0255,.0185,t),10);m.set(M.SMOOTH,c[5]);m.push().T(0,.157,.134).S(.88,.92,1.15);m.sphere(0,0,0,.0218,12);m.pop();m.set(M.SMOOTH,0x2a2a2c);m.push().T(0,.153,.156).RX(PI/2+.12);m.lathe([[.0054,0],[0,.02]],8);m.pop();
   const D=[0,.065,.13,.19,.255,.32],F=[.052,.066,.07,.054,.018,-.035],B=[-.07,-.082,-.086,-.094,-.09,-.066],k1=rgb(c[1]),k2=rgb(c[2]);
   for(const s of[-1,1]){m.set(M.SMOOTH,c[1]);const G=D.map((d,i)=>{const x=.026+(d<=.13?d*cos(a1):.13*cos(a1)+(d-.13)*cos(a2)),y=.148+(d<=.13?d*sin(a1):.13*sin(a1)+(d-.13)*sin(a2));return[0,.3,.62,.8,1].map(t=>[s*x,y+.012*sin(t*PI)-.01*t,lerp(F[i],B[i],t)])});
    sheet(s>0?G:G.map(r=>r),(u,t)=>{const k=max(ss(.72,.86,t),ss(.8,1,u)*.9);return k1.map((q,i)=>lerp(q,k2[i],k))})}})});
 // крошки: горсть на асфальте, три стадии, и одна в полёте
 for(let j=0;j<3;j++)P('kro'+j,()=>{const r=rng(77);m.set(M.SMOOTH,0xecd3a0);for(let i=0;i<26;i++){const a=r()*TAU,d=.52*Math.sqrt(r()),s=.0045+r()*.0055,k=r();if(k<j*.36)continue;m.push().T(cos(a)*d,s*.6,sin(a)*d).RY(a*3).S(1,.75,1.25);m.sphere(0,0,0,s,6);m.pop()}});
 P('kroh',()=>{m.set(M.SMOOTH,0xecd3a0);m.sphere(0,0,0,.009,6)});

 // мыльница: правый край в ладони, корпус уходит влево (+x), объектив от нас (+z), к нам крышка с окошком плёнки и датой
 P('cam',()=>{m.set(M.CARPAINT,0xc4bfb2);m.rbox(-.024,-.033,-.004,.098,.032,.021,.008,9);m.rbox(.02,.024,.0,.076,.0375,.0195,.006,9);m.set(M.SMOOTH,0x1d1e22);m.rbox(-.0245,-.0325,-.0185,.0985,.0315,-.002,.006,9);
  m.set(M.SMOOTH,0x2b2c31);m.rbox(.006,-.027,-.0197,.09,.0185,-.017,.0012,9);m.set(M.GLOSS,0x08090b);m.box(.071,-.017,-.0203,.081,.011,-.019,'z',9);m.set(M.SMOOTH,0xe0b23a);m.box(.0725,-.0145,-.0206,.0795,-.001,-.019,'z',9);
  m.set(M.CHROME,0x8f9498);m.rbox(.036,.0205,-.0212,.058,.0325,-.0175,.0015,9);m.set(M.GLOSS,0x040507);m.box(.0385,.0225,-.0216,.0555,.0305,-.019,'z',9);
  m.set(M.SMOOTH,0xa3ad92);m.box(.006,.0225,-.0192,.027,.029,-.018,'z',9);m.set(M.SMOOTH,0x23261f);for(const q of[.0085,.0105,.0145,.0185,.0205,.0225])m.box(q,.0238,-.0195,q+.0011,.0277,-.019,'z',9);
  m.set(M.CHROME,0xd4d6d6);m.push().T(-.008,.0315,.006);m.lathe([[.0068,0],[.0066,.003],[0,.0034]],14);m.pop();m.set(M.GLOSS,0xeef3f5);m.box(.066,.013,.019,.092,.027,.0222,'xXyYZ',9);m.set(M.GLOSS,0x101216);m.box(.026,.0265,.018,.046,.035,.0204,'Z',9);m.set(M.EMIT,0xff3a22,.35);m.box(.056,.027,.018,.0605,.0315,.0206,'Z',9);
  m.push().T(.036,-.005,.02).RX(PI/2);m.set(M.SMOOTH,0x141518);m.lathe([[.022,0],[.022,.009],[.0175,.0095],[.0175,.021],[.012,.0215],[.012,.017]],22);m.set(M.GLOSS,0x18213a);m.lathe([[.0122,.0165],[.008,.0185],[0,.0192]],18);m.pop();
  m.set(M.SMOOTH,0x131416);m.tube([[-.022,.014,.004],[-.034,.002,-.004],[-.039,-.04,-.012],[-.034,-.088,-.014],[-.024,-.103,-.013],[-.017,-.088,-.011],[-.019,-.045,-.006],[-.0225,.006,.002]],.0017,6)});

 // потерянное: вязаная варежка, детская панамка и записка на бечёвке. Ноль — верхняя планка ворот
 const mit=(c,w)=>{m.set(M.SMOOTH,c);const oval=(y,a,b,x=0)=>{const o=[];for(let j=0;j<=14;j++){const g=j/14*TAU;o.push([x+cos(g)*a,y,sin(g)*b])}return o};
  sheet([oval(.004,.034,.021),oval(-.02,.037,.023),oval(-.05,.041,.025),oval(-.085,.047,.026,.002),oval(-.115,.047,.025,.002),oval(-.142,.041,.021,.002),oval(-.158,.027,.014,.002),oval(-.163,.004,.003,.002)],()=>rgb(c));sheet([oval(-.062,.012,.013,.036),oval(-.078,.016,.015,.051),oval(-.1,.017,.015,.062),oval(-.12,.013,.012,.066),oval(-.127,.003,.003,.066)],()=>rgb(c));
  m.set(M.SMOOTH,w);for(const y of[-.006,-.02,-.034])m.tube(oval(y,.036-y*.06,.0225-y*.05).slice(0,14),.0042,5,1);for(const s of[-1,1])for(const[x,y]of[[0,-.095],[.012,-.095],[-.012,-.095],[0,-.083],[0,-.107],[.009,-.086],[-.009,-.086],[.009,-.104],[-.009,-.104],[0,-.071],[0,-.119]]){m.push().T(x+.002,y,s*.0262);m.sphere(0,0,0,.0034,5);m.pop()}};
 P('var0',()=>mit(0xa8262b,0xf1ece2));P('var1',()=>mit(0x2f4a6b,0xd9b24a));
 P('var2',()=>{m.set(M.SMOOTH,0xf2e3b8);m.push().T(0,-.075,0);m.lathe([[.135,0],[.128,.006],[.088,.03],[.084,.045],[.08,.085],[.055,.102],[0,.106]],22);m.lathe([[0,.1],[.05,.096],[.076,.08],[.08,.045],[.085,.028],[.126,.002]],22);m.set(M.SMOOTH,0xd8433a);m.lathe([[.0895,.03],[.0862,.046]],22);for(let i=0;i<9;i++){const a=i*.7;m.push().T(cos(a)*.108,.0195,sin(a)*.108);m.sphere(0,0,0,.007,6);m.pop()}m.pop()});
 P('zap',()=>{m.set(M.SMOOTH,0xb99a63);m.tube([[0,.004,.02],[0,.021,0],[0,.004,-.02],[0,-.02,-.004],[0,-.034,.012]],.0016,5);sheet([[[-.062,-.03,.017],[-.02,-.031,.014],[.03,-.03,.014],[.066,-.031,.02]],[[-.063,-.075,.019],[-.02,-.076,.013],[.03,-.075,.013],[.067,-.076,.024]],[[-.06,-.122,.029],[-.018,-.124,.017],[.03,-.124,.017],[.064,-.121,.033]]],()=>rgb(0xf6f1e2));m.set(M.SMOOTH,0x24408e);for(let k=0;k<5;k++)m.tube([[-.05,-.05-k*.014,.0205+k*.0012],[-.01,-.049-k*.014,.0166],[k===4?.0:.05,-.05-k*.014,.0186+k*.0014]],.00085,3);
  m.set(M.GLOSS,0xd8433a);m.push().T(.012,-.03,.03).RZ(.5);m.lathe([[.0,-.012],[.0085,-.009],[.0095,0],[.0085,.009],[0,.012]],10);m.set(M.GLOSS,0xf2b431);for(const s of[-1,1])m.lathe([[.002,s*.011],[.009,s*.02]],10);m.pop()});

 // «шестёрка»: кузов из панелей, внутри всё настоящее: приборы, деревянная накидка, иконки, розочка на рычаге. +x вперёд, +z правый борт
 P('zhig',()=>{const C=0xc4b083,body=()=>rgb(C),Z2=[.70,.755,.785,.79,.782,.77,.748],Y=[.27,.34,.5,.66,.73,.76,.865],W=x=>1-.075*Math.pow(abs(x)/2.04,5),top=x=>x>.66?lerp(.865,.80,(x-.66)/1.38):x<-1.14?lerp(.875,.835,(-1.14-x)/.9):.87,X=[];for(let i=0;i<=24;i++)X.push(-2.04+i*.17);const box=(c,mt,a,...q)=>{m.set(mt,c,a);m.box(...q)},rb=(c,mt,a,...q)=>{m.set(mt,c,a);m.rbox(...q)};
  m.set(M.CARPAINT,C,.5);for(const s of[-1,1])sheet(X.map(x=>Y.map((y,j)=>[x,j===6?top(x):y,s*Z2[j]*W(x)])),body);
  const lid=(a,b)=>{const g=[];for(let i=0;i<=6;i++){const x=lerp(a,b,i/6),r=[];for(let j=0;j<=10;j++){const z=(j/5-1)*.748*W(x);r.push([x,top(x)+.024*(1-(j/5-1)**2)*(abs(j-5)<4?1:.85),z])}g.push(r)}return g};sheet(lid(.64,2.04),body);sheet(lid(-2.04,-1.12),body);
  m.set(M.CARPAINT,C,.5);m.box(1.96,.27,-.66,2.036,.80,.66,'X',9);m.box(-2.036,.27,-.66,-1.96,.835,.66,'x',9);
  // решётка и четыре фары
  box(0x08090a,M.GLOSS,1,2.0,.475,-.665,2.05,.745,.665,'XyYzZ',9);m.set(M.CHROME,0xdfe3e6);m.tube([[2.052,.475,-.665],[2.052,.745,-.665],[2.052,.745,.665],[2.052,.475,.665]],.009,5,1);for(let i=0;i<7;i++)m.box(2.05,.5+i*.034,-.27,2.057,.507+i*.034,.27,'XY',9);m.rbox(2.05,.585,-.035,2.064,.64,.035,.004,9);
  for(const z of[-.57,-.385,.385,.57]){m.push().T(2.048,.61,z).RZ(-PI/2);m.set(M.CHROME,0xe4e7e9);m.lathe([[.094,-.01],[.094,.016],[.08,.02],[.074,.008]],20);m.set(M.EMIT,0xffe9bd,.62);m.lathe([[.075,.008],[.05,.016],[0,.02]],16);m.pop()}
  for(const s of[-1,1]){const f=s>0;rb(0xe2e5e7,M.CHROME,1,f?2.045:-2.125,.375,-.785,f?2.125:-2.045,.455,.785,.022,9);rb(0x101113,M.LEATHER,1,f?2.118:-2.137,.398,-.79,f?2.137:-2.118,.432,.79,.006,9);for(const z of[-.5,.5])rb(0x101113,M.LEATHER,1,f?2.1:-2.15,.35,z-.025,f?2.15:-2.1,.48,z+.025,.01,9)}
  for(const s of[-1,1]){rb(0xd9dde0,M.CHROME,1,-2.056,.555,s*.545-.155,-2.03,.735,s*.545+.155,.01,9);box(0x8c1410,M.EMIT,.3,-2.06,.565,s*.545-.145,-2.055,.725,s*.545+(s>0?.05:.145),'x',9);box(0x9a5a14,M.EMIT,.12,-2.0605,.565,s>0?.6:-.69,-2.056,.725,s>0?.69:-.6,'x',9)}
  m.set(M.ATLAS,[1,1,1]);m.pic([2.14,.30,.26],[0,0,-.52],[0,.112,0],A.plate1.r);m.pic([-2.062,.58,-.26],[0,0,.52],[0,.112,0],A.plate1.r);
  // борт: молдинг, швы дверей, ручки, зеркала, арки и колёса
  for(const s of[-1,1]){m.set(M.CHROME,0xd6dadc);m.tube([[-1.93,.505,s*.77],[-1,.505,s*.789],[1,.505,s*.789],[1.95,.505,s*.765]],.0065,5);m.tube([[.66,.873,s*.752],[-1.15,.878,s*.752]],.007,5);m.set(M.SMOOTH,0x2a241b);for(const[x,y]of[[.6,.3],[-.35,.3],[-1.02,.62]])m.tube([[x,y,s*.777],[x,.5,s*.7905],[x,.73,s*.787],[x,.865,s*.753]],.0028,4);
   m.set(M.CHROME,0xe2e5e7);for(const x of[-.26,-.93])m.rbox(x-.07,.768,s>0?.77:-.796,x+.07,.79,s>0?.796:-.77,.006,9);m.tube([[.5,.87,s*.75],[.49,.93,s*.82]],.007,5);m.set(M.LEATHER,0x17171a);m.rbox(.47,.925,s>0?.79:-.905,.5,.985,s>0?.905:-.79,.012,9);m.set(M.CHROME,0x6f7a84);m.box(.468,.932,s>0?.797:-.898,.4695,.978,s>0?.898:-.797,'x',9);
   for(const x of[1.27,-1.15]){m.push().T(x,.31,s*.792).RX(PI/2*s);m.set(M.SMOOTH,0x050506);m.lathe([[.352,-.05],[.352,.004],[0,.005]],22,s>0?PI:0,s>0?TAU:PI);m.pop();m.push().T(x,.30,s*.715).RX(PI/2*s);m.set(M.LEATHER,0x111214);m.lathe([[.19,-.09],[.285,-.09],[.3,-.06],[.3,.06],[.285,.085],[.2,.09]],24);m.set(M.CHROME,0x9ba0a3);m.lathe([[.2,.082],[.17,.07],[.12,.09],[.1,.1],[.06,.1],[0,.105]],20);m.set(M.SMOOTH,0x15161a);for(let i=0;i<10;i++){const a=i*TAU/10;m.push().T(cos(a)*.15,.079,sin(a)*.15);m.sphere(0,0,0,.013,5);m.pop()}m.pop()}}
  // стойки и крыша; сверху краска, изнутри светлая обивка
  m.set(M.CARPAINT,C,.5);for(const s of[-1,1]){const pil=(a,b,c,d)=>sheet([[[a,.862,s*.745],[b,.862,s*.745]],[[lerp(a,c,.5),1.12,s*.685],[lerp(b,d,.5),1.12,s*.685]],[[c,1.372,s*.603],[d,1.372,s*.603]]],body);pil(.665,.6,.2,.13);pil(-.3,-.39,-.33,-.41);pil(-.99,-1.2,-.83,-.97)}
  const roof=(d,c)=>{const g=[];for(let i=0;i<=9;i++){const x=lerp(.215,-.98,i/9),r=[];for(let j=0;j<=10;j++){const u=j/5-1;r.push([x,1.368-d+.05*(1-Math.pow(abs(u),2.6))*(1-.5*Math.pow(abs((x+.38)/.6),4)),u*(.606-d*.6)])}g.push(r)}m.set(d?M.SMOOTH:M.CARPAINT,c,d?1:.5);sheet(g,()=>rgb(c))};roof(0,C);roof(.018,0xa89d86);
  m.set(M.CHROME,0xd6dadc);for(const s of[-1,1])m.tube([[.67,.872,s*.75],[.2,1.372,s*.61],[-.95,1.375,s*.61],[-1.2,.878,s*.75]],.007,5);
  // салон
  const DK=0x1a181a,SEAT=0x4a3324;box(DK,M.SMOOTH,1,-1.12,.3,-.72,.66,.31,.72,'Y',9);box(DK,M.SMOOTH,1,.645,.3,-.72,.66,.872,.72,'x',9);for(const s of[-1,1]){m.set(M.LEATHER,0x3b2b20);sheet([[[-1.14,.3,s*.716],[.64,.3,s*.716]],[[-1.14,.868,s*.716],[.64,.868,s*.716]]],()=>rgb(0x3b2b20));m.set(M.CHROME,0xb9bdc0);m.tube([[-.2,.62,s*.7],[-.05,.62,s*.672],[.05,.62,s*.672],[.12,.62,s*.7]],.009,5)}
  rb(DK,M.LEATHER,1,.41,.61,-.7,.67,.89,.7,.03,9);rb(DK,M.LEATHER,1,.36,.82,-.66,.6,.905,-.05,.02,9);box(0x7d4d27,M.WOOD,1,.4,.7,-.68,.4095,.808,.68,'x',9);m.set(M.CHROME,0xcfd3d5);m.tube([[.4,.697,-.68],[.4,.697,.68]],.003,4);m.tube([[.4,.811,-.68],[.4,.811,.68]],.003,4);
  for(const[z,r,a]of[[-.52,.036,.8],[-.4,.05,2.2],[-.275,.05,1.2],[-.17,.036,2.6],[-.09,.03,1.9]]){m.push().T(.398,.755,z).RZ(PI/2);m.set(M.CHROME,0xd9dcde);m.lathe([[r,0],[r,.012],[r-.006,.012]],18);m.set(M.GLOSS,0x0a0c0b);m.lathe([[r-.005,.004],[0,.004]],16);m.set(M.EMIT,0xa9e0b4,.55);for(let i=0;i<9;i++){const g=-.6+i*.52;m.push().T(cos(g)*(r-.013),.006,sin(g)*(r-.013));m.box(-.0022,0,-.0022,.0022,.001,.0022,'Y',9);m.pop()}m.set(M.EMIT,0xff5a2a,.8);m.tube([[0,.007,0],[cos(a)*(r-.014),.007,sin(a)*(r-.014)]],.0012,4);m.pop()}
  rb(0x0b0b0d,M.GLOSS,1,.385,.6,-.095,.415,.675,.095,.004,9);box(0xffa24a,M.EMIT,.9,.3835,.645,-.055,.3845,.658,.03,'x',9);m.set(M.CHROME,0xc8ccce);for(const z of[-.08,.08]){m.push().T(.386,.63,z).RZ(PI/2);m.lathe([[.011,0],[.01,.014],[0,.015]],10);m.pop()}
  // баранка, рычаг с розочкой, ручник
  m.push().T(.155,.82,-.36).RZ(1.13);m.set(M.LEATHER,0x121214);{const o=[];for(let i=0;i<26;i++)o.push([cos(i/26*TAU)*.19,0,sin(i/26*TAU)*.19]);m.tube(o,.0115,8,1)}m.set(M.METAL,0x2a2b2e);for(const s of[-1,1])m.tube([[0,-.02,0],[.02,-.012,s*.1],[.012,0,s*.186]],.009,5);m.set(M.LEATHER,0x17171a);m.lathe([[.045,-.05],[.05,-.02],[.045,-.004],[0,.0]],14);m.tube([[0,-.04,0],[-.05,-.32,0]],.026,8);m.pop();
  m.set(M.CHROME,0xb9bdc0);m.tube([[.16,.33,0],[.13,.46,0],[.08,.6,0]],.007,6);m.set(M.LEATHER,0x101012);m.lathe([[.075,0],[.03,.1],[.012,.14]].map(([r,y])=>[r,y+.33]),12);m.push().T(.077,.618,0);m.set(M.GLOSS,0xb7d2c6);m.sphere(0,0,0,.027,12);m.set(M.SMOOTH,0xc2263a);for(let i=0;i<5;i++){m.push().T(cos(i*TAU/5)*.012,.0235,sin(i*TAU/5)*.012);m.sphere(0,0,0,.0075,6);m.pop()}m.pop();
  // кресла и деревянная накидка на водительском
  for(const s of[-1,1]){rb(SEAT,M.LEATHER,1,-.47,.36,s*.36-.24,.05,.495,s*.36+.24,.05,.4);m.push().T(-.45,.47,s*.36).RZ(.2);m.rbox(-.07,0,-.235,.055,.55,.235,.05,.4);m.rbox(-.045,.585,-.12,.03,.72,.12,.03,.4);m.set(M.CHROME,0xb9bdc0);for(const z of[-.06,.06])m.tube([[0,.53,z],[0,.6,z]],.005,5);if(s<0){m.set(M.WOOD,0xb88a50);for(let i=0;i<9;i++)for(let j=-3;j<4;j++){m.push().T(.06,.06+i*.054,j*.058);m.sphere(0,0,0,.017,5);m.pop()}}m.pop()}
  rb(SEAT,M.LEATHER,1,-1.08,.36,-.66,-.62,.5,.66,.05,.4);m.push().T(-1.08,.47,0).RZ(.22);m.rbox(-.07,0,-.66,.05,.5,.66,.05,.4);m.pop();box(DK,M.SMOOTH,1,-1.2,.872,-.72,-1.02,.876,.72,'Y',9);
  // зеркало, козырьки, та самая ручка, три иконки
  rb(0x17171a,M.SMOOTH,1,.11,1.268,-.12,.135,1.325,.12,.01,9);box(0x8f9aa3,M.CHROME,1,.108,1.274,-.113,.1095,1.319,.113,'x',9);m.set(M.METAL,0x2a2b2e);m.tube([[.13,1.3,0],[.17,1.37,0]],.005,5);for(const z of[-.36,.36])rb(0x9a8f79,M.SMOOTH,1,.05,1.345,z-.19,.17,1.36,z+.19,.006,9);m.set(M.LEATHER,0x151517);m.tube([[.02,1.345,.55],[0,1.312,.535],[-.17,1.312,.535],[-.19,1.345,.55]],.0095,6);
  for(const[z,h]of[[-.012,.05],[.035,.058],[.082,.05]]){m.push().T(.47,.888,z).RZ(-.2);m.set(M.METAL,0xc79a3a);m.rbox(-.004,0,-.02,.004,h,.02,.002,9);m.set(M.SMOOTH,0x6b2f1c);m.box(-.0046,.006,-.015,-.004,h-.006,.015,'x',9);m.set(M.METAL,0xe0b950);m.push().T(-.005,h*.64,0);m.sphere(0,0,0,.008,7);m.pop();m.set(M.SMOOTH,0x2c4a72);m.box(-.0052,.008,-.009,-.0047,h*.46,.009,'x',9);m.pop()}});
 P('zhigs',()=>{m.glass=true;m.set(M.GLASS,0x26333a,.42);const pane=(a,b,c,d)=>{const g=[];for(let i=0;i<=4;i++){const u=i/4,r=[];for(let j=0;j<=4;j++){const v=j/4;r.push([0,1,2].map(k=>lerp(lerp(a[k],b[k],v),lerp(d[k],c[k],v),u)+(k===0?sin(u*PI)*.012:0)))}g.push(r)}sheet(g,()=>rgb(0x26333a))};pane([.655,.87,-.735],[.655,.87,.735],[.195,1.37,.6],[.195,1.37,-.6]);pane([-1.19,.875,.735],[-1.19,.875,-.735],[-.965,1.37,-.6],[-.965,1.37,.6]);
  pane([.595,.872,-.742],[-.3,.872,-.742],[-.33,1.37,-.604],[.14,1.37,-.604]);for(const s of[-1,1])pane([-.39,.872,s*.742],[-1.0,.872,s*.742],[-.84,1.37,s*.604],[-.41,1.37,s*.604]);pane([.595,.872,.742],[-.3,.872,.742],[-.305,.96,.72],[.505,.96,.72]);m.glass=false});
 P('zhigb',()=>{m.set(M.EMIT,0xff9a26,1.6);for(const s of[-1,1]){m.rbox(2.05,.47,s*.6-.07,2.075,.505,s*.6+.07,.006,9);m.box(-2.063,.565,s>0?.6:-.69,-2.061,.725,s>0?.69:-.6,'x',9);m.rbox(1.62,.6,s>0?.77:-.8,1.68,.63,s>0?.8:-.77,.006,9)}});
 P('elka',()=>{m.set(M.SMOOTH,0xe8e2d0);m.tube([[0,.0,0],[0,.052,.0]],.0009,4);const q=[[0,.004],[-.012,.005],[-.032,.017],[-.033,.008],[-.054,.024],[-.055,.011],[-.08,.031],[-.081,.007],[-.094,.007]];m.set(M.SMOOTH,0x2f8a3e);sheet(q.map(([y,w])=>[[0,y,-w],[0,y,w]]),()=>rgb(0x2f8a3e))});
 P('yabl',()=>{m.set(M.GLOSS,0xb8402b);m.lathe([[0,-.028],[.013,-.034],[.026,-.029],[.036,-.012],[.0385,.004],[.034,.019],[.022,.029],[.01,.029],[0,.021]],18);m.set(M.WOOD,0x5b3d22);m.tube([[0,.02,0],[.003,.034,.001],[.008,.046,.002]],.0016,5);m.set(M.SMOOTH,0x4d8a35);sheet([[[.006,.04,0],[.006,.0401,.001]],[[.018,.05,-.008],[.018,.05,.01]],[[.032,.052,-.006],[.032,.052,.009]],[[.042,.047,.001],[.042,.0471,.002]]],()=>rgb(0x4d8a35))});
}

// ── жизнь ──
export function initEggs(E){
 const {snd,ui,store}=E,m4=E.m4,fem=n=>!!HEADS[n.h]?.f;let G=null,on=0;
 const R=()=>E.R(),put=(k,m,amb,o)=>G.props.push({k,m,amb,zone:'street',nr:1,...o});
 // подсказка: как у остальных — ближе и прямее важнее
 const hint=(o,x,z,r,t,f,pr=0)=>{const p=G.p,d=hypot(x-p.x,z-p.z);if(d>r)return;const a=abs(ang(atan2(x-p.x,-(z-p.z))-p.yaw));if(a>1.25&&d>.7)return;o.push({s:d+a*.8-pr,t,f,x,z})};
 const tell=(n,id)=>{n.vo??=SAY[id][0];if(n.walk)n.stay=max(n.stay===1?0:n.stay??0,G.t+3.4);return E.speak(n,id,SAY[id][1])};
 // кто-нибудь рядом, кто может отозваться: не чтец, не известный человек, не занят разговором
 const someone=(x,z,r,ok)=>{let b=null,d0=r;for(const n of G.npc){if(n.zone!==G.zone||n.vip||n.name||n.trm||['poet','brod','bar','dj','gtr'].includes(n.role)||n.spT>G.t||G.tk?.n===n||ok&&!ok(n))continue;const d=hypot(n.x-x,n.z-z);if(d<d0){b=n;d0=d}}return b};
 // фраза по полу того, кто отозвался; подряд одна и та же не повторяется
 const last={};const react=(x,z,r,ids,k='')=>{const n=someone(x,z,r);if(!n)return;const g=fem(n)?'f':'m',L=ids.filter(i=>SAY[i][0][0]===g),i=L.length>1?any(L.filter(q=>q!==last[k+g])):L[0];if(!i)return;last[k+g]=i;tell(n,i);n.sm=1;return n};

 // отложенное — по часам игры, а не по настенным
 const Q=[],later=(s,f)=>Q.push([G.t+s,f]),due=()=>{for(let i=0;i<Q.length;i++)if(Q[i][0]<=G.t){const f=Q.splice(i--,1)[0][1];f()}};

 // ═══ голуби у Маяковского ═══
 const HOMES=[[-23.4,22.4,1.65],[-11.4,24.6,1.1],[-28.6,18.4,1.7]],TOP=[-16.93,5.64,19.6];
 const F={b:[],h:0,food:null,t:0,amb:null,ta:0,coo:4,up:0};
 const flap=n=>{for(let i=0;i<n;i++)snd.noise(.05,{f:650+random()*950,q:.8,v:.045+random()*.05,dl:i*.045+random()*.04})};
 const coo=()=>{let t=0;for(const[d,f]of[[.18,292],[.4,338],[.15,284]]){for(let k=0;k<d*24;k++)snd.tone(f+random()*8,.07,{v:.026,a:.014,dl:t+k/24,type:'triangle'});t+=d+.05}};
 const spot=(h,i)=>{const[x,z,r]=HOMES[h],a=i*2.4+random(),d=r*Math.sqrt((i+.5)/14);return[x+cos(a)*d,z+sin(a)*d]};
 const cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
 function birds(){const r=rng(41);F.b=[];for(let i=0;i<14;i++){const[x,z]=spot(0,i);F.b.push({i,v:i%7===3?2:i%4===1?1:0,x,y:SW,z,a:r()*6.3,st:0,t:r()*2.5,s:.94+r()*.14,ph:r()*9,w:0,rx:0,hd:0,hy:0,sp:0,tx:x,tz:z})}F.b[13].st=5;Object.assign(F.b[13],{x:TOP[0],y:TOP[1],z:TOP[2],a:-2.6})}
 // лететь по точкам: P — путь, dl — задержка, end — куда сесть
 function fly(b,P,dl,o={}){const L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1],P[i][2]-P[i-1][2]));b.st=4;b.f={P,L,s:0,t:-dl,v:0,V:o.v??9.5,top:o.top};b.fl=random()*6}
 const land=(b,to)=>{const q=F.b.filter(o=>o!==b&&o.st!==5);let p=spot(to,b.i);for(let i=0;i<8&&q.some(o=>hypot((o.lx??o.x)-p[0],(o.lz??o.z)-p[1])<.3);i++)p=spot(to,b.i+i*3);b.lx=p[0];b.lz=p[1];return p};
 // вся стая: вверх от того, кто бежит, круг над памятником — и на другой край сквера
 function scatter(x,z){F.food=null;const p=G.p;let to=F.h;for(let k=1;k<3;k++){const h=(F.h+k)%3;if(to===F.h||hypot(HOMES[h][0]-p.x,HOMES[h][1]-p.z)>hypot(HOMES[to][0]-p.x,HOMES[to][1]-p.z))to=h}F.h=to;F.up=G.t;const dir=random()<.5?1:-1;let top=F.b.some(b=>b.st===5);
  for(const b of F.b){if(b.st===4||b.st===5&&random()<.5)continue;if(b.st===5)top=0;let dx=b.x-x,dz=b.z-z;const d=hypot(dx,dz)||1,e=random()-.5;dx=dx/d+e*.6;dz=dz/d+random()*.6-.3;const S=[b.x,b.y,b.z],r=6+random()*2.2,h=5.4+random()*2.2,C=[-18.6,19.2],P=[S,S,[S[0]+dx*.7,S[1]+.95,S[2]+dz*.7],[S[0]+dx*2.6,S[1]+2.9,S[2]+dz*2.6]];
   const goTop=!top&&b.st!==5&&random()<.4,q=goTop?[TOP[0],TOP[2]]:land(b,to);if(goTop)top=1;let a=atan2(P[3][2]-C[1],P[3][0]-C[0]);const a1=atan2(q[1]-C[1],q[0]-C[0]);let n=TAU*.85;while(abs(ang(a+dir*n-a1+dir*.9))>.3)n+=.2;const N=Math.ceil(n/.55);
   for(let i=1;i<=N;i++){const g=a+dir*n*i/N,k=min(1,i/3);P.push([C[0]+cos(g)*r,lerp(P[3][1],h+sin(i*1.3+b.ph)*.4,k),C[1]+sin(g)*r])}
   const Q=P.at(-1),y=goTop?TOP[1]:SW,ux=Q[0]-q[0],uz=Q[2]-q[1],l=hypot(ux,uz)||1;P.push([q[0]+ux/l*2.4,y+1.7,q[1]+uz/l*2.4],[q[0]+ux/l*.55,y+.34,q[1]+uz/l*.55],[q[0],y,q[1]],[q[0],y,q[1]]);fly(b,P,hypot(b.x-x,b.z-z)*.05+random()*.14,{top:goTop})}
  flap(26);later(.9,()=>flap(10));const n=react(HOMES[0][0],HOMES[0][1],11,['e_g0','e_g1','e_g2','e_g3'],'g');if(n)n.lookT=G.t+5}
 // короткий перелёт к крошкам
 const hop=(b,x,z)=>{const d=hypot(x-b.x,z-b.z),h=b.st===5?0:.5+d*.12,S=[b.x,b.y,b.z];b.lx=x;b.lz=z;fly(b,b.st===5?[S,S,[lerp(S[0],x,.35),S[1]+.3,lerp(S[2],z,.35)],[lerp(S[0],x,.8),1.6,lerp(S[2],z,.8)],[x,SW,z],[x,SW,z]]:[S,S,[lerp(S[0],x,.25),SW+h,lerp(S[2],z,.25)],[lerp(S[0],x,.75),SW+h*.9,lerp(S[2],z,.75)],[x,SW,z],[x,SW,z]],random()*.5,{v:4.6})};
 function crumble(){const p=G.p;let d=1.75,x=0,z=0;for(;d>.7;d-=.15){x=p.x+sin(p.yaw)*d;z=p.z-cos(p.yaw)*d;if(E.free(x,z,.3))break}F.food={x,z,t:0,j:0,y:E.floorY(x,z,SW)};G.anim={k:'cheers',t:0,d:1.1};snd.noise(.16,{f:2300,q:.7,v:.05,dl:.25});E.stamp('golub');
  later(1.9,()=>ui.toast('Полбулки','Сбежались все. Один остался у поэта на голове'));later(5.2,()=>{if(F.food)react(x,z,9,['e_g4','e_g5','e_g6','e_g7'],'f')})}
 function stroll(b,dt,near){const p=G.p,food=F.food;b.t-=dt;let v=0;const dx=b.x-p.x,dz=b.z-p.z,d=hypot(dx,dz);
  if(food&&food.t>.55+b.ph*.09){const a=b.i*2.4,q=.2+.34*((b.i*5)%13)/13,x=food.x+cos(a)*q,z=food.z+sin(a)*q,g=hypot(x-b.x,z-b.z);if(g>3.2&&b.st!==2){hop(b,x,z);return}if(g>.09&&b.st!==2){b.tx=x;b.tz=z;v=1.15+.2*sin(b.ph)}else{b.st=2;b.w=0;if(b.t<0)b.t=.5+random()*1.3}}
  else if(near&&d<1.35){b.st=1;b.tx=b.x+dx/d*1.1;b.tz=b.z+dz/d*1.1;b.t=.7;v=1}
  else if(b.st===1){v=.33+.1*sin(b.ph);if(b.t<0||hypot(b.tx-b.x,b.tz-b.z)<.1)b.st=random()<.6?2:0,b.t=.8+random()*2.4}
  else if(b.t<0){const k=random();if(b.st===2&&k<.35){b.st=0;b.t=.6+random()*1.6}else{const q=spot(F.h,random()*13|0);b.st=1;b.tx=q[0];b.tz=q[1];b.t=1.6+random()*3}}
  // шаг: голова замирает, тело её догоняет
  if(v){const w=atan2(b.tx-b.x,b.tz-b.z);b.a+=ang(w-b.a)*min(1,dt*9);const go=v*max(0,cos(ang(w-b.a)));let nx=b.x+sin(b.a)*go*dt,nz=b.z+cos(b.a)*go*dt;for(const o of F.b)if(o!==b&&o.st<4){const ex=nx-o.x,ez=nz-o.z,e=hypot(ex,ez);if(e<.21&&e>.001){nx+=ex/e*(.21-e)*.5;nz+=ez/e*(.21-e)*.5}}if(E.free(nx,nz,.05,SW)){b.x=nx;b.z=nz}else b.t=0;b.w=(b.w+go*dt/.135)%1}
  const u=b.w,bob=v?(u<.6?lerp(.02,-.018,u/.6):lerp(-.018,.02,(u-.6)/.4)):.004*sin(G.t*1.3+b.ph);let rx=0,hd=0;
  if(b.st===2){const c=(G.t*(food?2.3:1.25)+b.ph)%1,k=c<.55?sin(c/.55*PI):0;rx=.18+.5*k;hd=.5+1.15*k}
  const e=min(1,dt*(b.st===2?26:10));b.rx+=(rx-b.rx)*e;b.hd+=(hd-b.hd)*e;b.bob=bob;b.hy+=((b.st===0?sin(G.t*.9+b.ph*3)*.9:0)-b.hy)*min(1,dt*(sin(G.t*2.1+b.ph)>0?14:1));b.y=E.floorY(b.x,b.z,SW)}
 function wing(b,dt){const f=b.f;f.t+=dt;if(f.t<0)return;const T=f.L.at(-2),left=T-f.s;f.v+=(min(f.V,left*1.7+.75)-f.v)*min(1,dt*(f.t<.7?2.6:4));f.s=min(T,f.s+f.v*dt);let i=1;while(i<f.P.length-3&&f.s>f.L[i+1])i++;const g=clamp((f.s-f.L[i])/((f.L[i+1]-f.L[i])||1),0,1),q=k=>cr(f.P[i-1][k],f.P[i][k],f.P[i+1][k],f.P[i+2][k],g),x=q(0),y=q(1),z=q(2),dx=x-b.x,dy=y-b.y,dz=z-b.z,h=hypot(dx,dz);
  if(h>1e-4){const w=atan2(dx,dz),k=ang(w-b.a);b.a+=k*min(1,dt*10);b.ro=(b.ro??0)+(clamp(-k*4,-.75,.75)-(b.ro??0))*min(1,dt*5)}const near=left<1.4;b.rx+=((near?-.55:-atan2(dy,h||.01)*.55)-b.rx)*min(1,dt*8);b.x=x;b.y=y;b.z=z;b.fl+=dt*6*(near||f.t<1?9.5:6.8);
  if(left<.03){b.st=f.top?5:0;b.t=random()*1.5;b.rx=0;b.ro=0;b.f=null;b.lx=b.lz=undefined;if(f.top&&!F.told){F.told=1;if(hypot(G.p.x-b.x,G.p.z-b.z)<16)ui.toast('Голубь сел на Маяковского','Поэт и ухом не повёл')}}}
 function flockT(dt){const p=G.p;F.seen=G.zone==='street'&&!G.inside&&hypot(p.x+22,p.z-15)<52;if(!F.seen)return;if(!F.b.length)birds();const v=hypot(p.vx,p.vz),[hx,hz]=HOMES[F.h];let close=9;for(const b of F.b)if(b.st<4)close=min(close,hypot(b.x-p.x,b.z-p.z));
  if(!G.sit&&(v>2.7&&close<3||v>1.5&&close<.62)&&!(F.food&&F.food.t<2.5)&&G.t-F.up>7)scatter(p.x,p.z);
  const near=v>.25;for(const b of F.b){if(b.st===4)wing(b,dt);else if(b.st===5){if(F.food&&F.food.t>6&&b.i%2&&random()<dt*.1)hop(b,...spot(F.h,3));b.hy=sin(G.t*.7+b.ph)*sin(G.t*.23)*1.1;b.rx=0;b.hd=0;b.bob=0}else stroll(b,dt,near)}
  if(F.food){const f=F.food;f.t+=dt;f.j=f.t<7?0:f.t<11.5?1:2;if(f.t>15){F.food=null;for(const b of F.b)if(b.st===2){b.st=1;b.t=1+random()*2;const q=spot(F.h,b.i);b.tx=q[0];b.tz=q[1]}}}
  if((F.coo-=dt)<0){F.coo=F.food?1.6+random()*2:5+random()*8;if(hypot(p.x-hx,p.z-hz)<11)coo()}}
 function flockD(s){if(!F.seen)return;if(!F.amb||G.t-F.ta>.4){F.ta=G.t;const h=HOMES[F.h];F.amb=R().ambient([h[0],.7,h[1]],'street',F.amb??{});F.amt=R().ambient([-17,5.4,17.6],'street',F.amt??{})}
  for(const b of F.b){const A=b.y>2.4?F.amt:F.amb;if(b.st===4&&b.f.t>=0){put('gf'+b.v+(floor(b.fl)%6),m4(b.x,b.y+.13,b.z,b.a,b.rx,b.ro??0,b.s),A);continue}
   put('gb'+b.v,m4(b.x,b.y,b.z,b.a,b.rx,0,b.s),A);const c=cos(b.rx),q=sin(b.rx),ny=.144,nz=.07+(b.bob??0),h=(ny*q+nz*c)*b.s;put('gh'+b.v,m4(b.x+sin(b.a)*h,b.y+(ny*c-nz*q)*b.s,b.z+cos(b.a)*h,b.a+b.hy*.8,b.rx+b.hd,0,b.s),A);if(b.y<1)shade(s,b.x,b.y,b.z,.13,.42)}
  const f=F.food;if(f){if(f.t>.62)put('kro'+f.j,m4(f.x,f.y+.004,f.z,1),F.amb);else if(f.t>.25){const u=(f.t-.25)/.37,p=G.p;for(let i=0;i<9;i++){const a=i*2.4,d=.42*Math.sqrt(i/9),x=f.x+cos(a)*d,z=f.z+sin(a)*d,X=p.x+sin(p.yaw)*.5,Z=p.z-cos(p.yaw)*.5;put('kroh',m4(lerp(X,x,u),lerp(p.y+1.3,f.y,u*u)+.1*sin(u*PI),lerp(Z,z,u),i),F.amb)}}}}
 const flockH=o=>{if(!F.seen||F.food||!F.b.length)return;let c=9,q=null;for(const b of F.b)if(b.st<4){const d=hypot(b.x-G.p.x,b.z-G.p.z);if(d<c){c=d;q=b}}if(q)hint(o,q.x,q.z,3.4,'Покрошить голубям',crumble,.5)};

 // ═══ плёночная мыльница и альбом ═══
 const S={film:store.get('film',[]),busy:0,shot:0,said:-99},WHO={oxxxy:'Оксимирон',fenichev:'Миша Феничев',yakovlev:'Саша Яковлев',solodnikov:'Николай Солодников'},ROLL=24,$=i=>document.getElementById(i),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
 const DATE=[[18,6,23],[18,11,14],[19,1,12],[18,7,14],[18,6,9]],MON=['белая ночь','ноябрь','январь','июль','июнь, вечер'],left=()=>ROLL-(store.get('rolln',0)%ROLL),kadr=n=>n+(n%10===1&&n!==11?' кадр':n%10>1&&n%10<5&&(n<10||n>20)?' кадра':' кадров');
 const place=()=>{const p=G.p,z=G.zone;if(E.V[z])return E.V[z].n??'Парадная';if(z==='street')return hypot(p.x+20,p.z-16)<17?'У Маяковского':p.x>96&&p.x<111&&p.z<-24?'Двор-колодец':p.z>12&&p.x>129?'Двор на Некрасова':'Улица Некрасова';return z==='lit'?'Литейный':z==='br'?'Троицкий мост':p.y>12?'Купол Зингера':p.x>-1800?'Невский':'У Невы'};
 function shoot(){if(G.anim||S.busy||ui.open)return;S.busy=1;G.anim={k:'foto',t:0,d:1.7};const p=G.p,L=[];snd.tone(1900,.5,{f2:7200,v:.006,a:.2});
  for(const n of G.npc){if(n.zone!==G.zone||n.trm||abs(n.y-p.y)>1.4)continue;const d=hypot(n.x-p.x,n.z-p.z);if(d<6.5&&abs(ang(atan2(n.x-p.x,-(n.z-p.z))-p.yaw))<.6)L.push([d,n])}
  // кто в кадре — оборачиваются, улыбаются, поднимают стаканы
  L.sort((a,b)=>a[0]-b[0]);for(const[,n]of L.slice(0,9)){n.fc=max(n.fc??0,G.t+4.5);const sm=n.sm;n.sm=1.25;if(n.walk)n.stay=n.stay===1?1:G.t+2.6;const up=!n.walk&&n.hold&&!/^(book|cig|phone|umb|guitar)/.test(n.hold)&&!['bar','dj'].includes(n.role)&&n.k===n.k0;if(up){n.k=n.h2?'sitcheers':'cheers';n.srv=G.t-.25}later(4,()=>{n.sm=sm;if(up)n.k=n.k0})}
  later(.86,()=>{S.shot=L.map(q=>q[1])});later(1.7,()=>{S.busy=0});
  later(2.3,()=>{if(G.t-S.said<14)return;const m=G.inside&&E.V[G.zone]?.man;if(m&&!m.flash&&hypot(m.x-p.x,m.z-p.z)<7){m.flash=1;S.said=G.t;tell(m,BARS[G.zone].shop?fem(m)?'e_ft':'e_fs':fem(m)?'e_fc':'e_fb');return}const c=L.filter(q=>!q[1].vip&&!q[1].name)[0];if(c&&c[0]<5){S.said=G.t;react(c[1].x,c[1].z,.3,['e_f0','e_f1','e_f2','e_f3','e_f4','e_f5'],'c')}})}
 // мыльницу держат выше стакана, крышкой к себе; перед снимком она поднимается к глазам
 function camHold(s){const a=s.people.find(n=>n.arms),q=s.props.find(q=>q.k==='cam');if(!a||!q||G.hand?.id!=='cam')return;const p=G.p,A=G.anim,t=A?A.t/A.d:0,u=A?.k==='foto'?ss(0,.32,t)*ss(1,.7,t):0,l=.045+.065*u,h=.085+.02*u,dx=-cos(p.yaw)*l,dz=-sin(p.yaw)*l,m=q.m;a.x+=dx;a.y+=h;a.z+=dz;q.m=m4(m[12]+dx,m[13]+h,m[14]+dz,a.yaw-.2*(1-u),.24*(1-u)-p.pit*.85,.05*(1-u))}
 // вспышка: свет от камеры, ближним достаётся больше
 const lit=(A,x,y,z,c)=>{const v=[c[0]-x,c[1]-y,c[2]-z],q=v[0]*v[0]+v[1]*v[1]+v[2]*v[2],d=Math.sqrt(q)||1;if(d>10)return A;const k=2/max(.9,q),a=new Float32Array(A.a);for(let i=0;i<3;i++){const j=(i*2+(v[i]>0?0:1))*4,w=k*abs(v[i])/d;a[j]+=w*1.03;a[j+1]+=w;a[j+2]+=w*.96}return{...A,a}};
 function photo(s,draw){const who=S.shot,c=s.cam,keep=[];S.shot=0;const ppl=s.people.filter(n=>!n.arms);for(const n of ppl)if(n.amb){keep.push([n,n.amb]);n.amb=lit(n.amb,n.x,n.y+1.3,n.z,c.p)}
  const L=innerWidth>=innerHeight;draw({...s,people:ppl,props:s.props.filter(q=>q.k!=='cam').map(q=>({...q,amb:lit(q.amb,q.m[12],q.m[13],q.m[14],c.p)})),cam:{...c,roll:(c.roll??0)+(random()-.5)*.055,fov:L?.86:1}});for(const[n,a]of keep)n.amb=a;
  try{develop(R().cv,who)}catch(e){console.warn('снимок не вышел',e.message)}
  const f=$('flash');f.classList.remove('go');void f.offsetWidth;f.classList.add('go');snd.noise(.03,{f:3400,q:.8,v:.22});snd.noise(.09,{f:900,q:.6,v:.16,dl:.012});snd.tone(2600,.05,{v:.03});
  // мотор перематывает кадр, вспышка заряжается
  for(let i=0;i<13;i++)snd.noise(.05,{f:480+i%2*160,q:3,v:.05,dl:.42+i*.062});snd.tone(118,.82,{f2:136,v:.028,a:.03,dl:.4,type:'sawtooth'});snd.tone(3100,2.4,{f2:11800,v:.004,a:.4,dl:1.3})}
 // проявка: выцветшие тени, тёплый свет, зерно, виньетка, иногда засветка, и дата в углу, как у всех мыльниц
 const SEG={0:'abcdef',1:'bc',2:'abged',3:'abgcd',4:'fgbc',5:'afgcd',6:'afgedc',7:'abc',8:'abcdefg',9:'abcdfg'},LN={a:[0,0,1,0],b:[1,0,1,1],c:[1,1,1,2],d:[0,2,1,2],e:[0,1,0,2],f:[0,0,0,1],g:[0,1,1,1]};
 function develop(cv,who){const W=cv.width,H=cv.height,L=W>=H,w=L?540:360,h=L?360:540,k=min(W/w,H/h),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(cv,(W-w*k)/2,(H-h*k)/2,w*k,h*k,0,0,w,h);
  const I=x.getImageData(0,0,w,h),a=I.data;for(let j=0,i=0;j<h;j++)for(let q=0;q<w;q++,i+=4){let r=a[i]/255,g=a[i+1]/255,b=a[i+2]/255;const l=.3*r+.59*g+.11*b,dx=q/w-.5,dy=j/h-.5,v=1.05-1.15*(dx*dx+dy*dy),n=(random()+random()-1)*.075*(1.1-l);const f=t=>{t=l+(t-l)*1.16;t=clamp(t*v,0,1);return .035+.94*(t*.5+.5*t*t*(3-2*t))+n};r=f(r)-.006+.045*l;g=f(g)+.014*(1-l)+.008*l;b=f(b)+.022*(1-l)-.04*l;a[i]=r*255;a[i+1]=g*255;a[i+2]=b*255}x.putImageData(I,0,0);
  x.globalCompositeOperation='screen';if(random()<.4){const e=random()<.5?0:w,g=x.createLinearGradient(e,0,e?w*.72:w*.28,h*.12);g.addColorStop(0,'rgba(255,96,24,.62)');g.addColorStop(.5,'rgba(255,60,10,.2)');g.addColorStop(1,'rgba(255,40,0,0)');x.fillStyle=g;x.fillRect(0,0,w,h)}
  // дата: семь палочек на цифру
  x.strokeStyle='#ff8a3c';x.lineWidth=2.1;x.lineCap='round';x.shadowColor='#ff5a10';x.shadowBlur=6;const D=DATE[G.mode]??DATE[0],T=`'${D[0]} ${D[1]} ${D[2]}`;let X=w-24-T.length*11.5;const Y=h-38;for(const t of T){x.beginPath();if(t==="'"){x.moveTo(X+7,Y-1);x.lineTo(X+5,Y+4)}else for(const g of SEG[t]??''){const[p,q,u,o]=LN[g];x.moveTo(X+p*7-q*.8,Y+q*8);x.lineTo(X+u*7-o*.8,Y+o*8)}x.stroke();X+=t==="'"?9:t===' '?8:12.5}
  const names=(who||[]).map(n=>WHO[n.vip??n.name]).filter(Boolean),n=store.get('rolln',0)+1;store.set('rolln',n);S.film.push({u:c.toDataURL('image/jpeg',.72),t:[...new Set(names)].slice(0,2).join(' и '),w:place()+', '+MON[G.mode]});S.film=S.film.slice(-ROLL);store.set('film',S.film);if(who?.length)E.stamp('foto');
  const b=$('snap');b.replaceChildren(Object.assign(el('img'),{src:S.film.at(-1).u,alt:'Снимок'}));b.classList.add('on');clearTimeout(S.st);S.st=setTimeout(()=>b.classList.remove('on'),5200);camUi();
  if(n%ROLL===0)later(1.2,()=>ui.toast('Плёнка кончилась','Заправили новую. Последние 24 кадра остались в альбоме'));else if(n===1)later(1.4,()=>ui.toast('Кадр первый',ui.touch?'Снимок ждёт в альбоме':'Снимок ждёт в альбоме, клавиша P'))}
 const camUi=()=>{const h=G.hand,c=h?.id==='cam';if(c){h.n=ui.touch?'Плёнка: '+left():'Мыльница, '+kadr(left());$('hn').textContent=h.n;$('sip').hidden=false;$('sipt').textContent='Снять'}if(h?.id==='yabl'){$('sip').hidden=false;$('sipt').textContent='Откусить'}if(h?.id==='var')$('sip').hidden=true;const b=$('balb');if(b)b.hidden=!c||!S.film.length};
 function album(i){if(!S.film.length){ui.toast('Альбом пуст',ui.touch?'Возьмите мыльницу и снимите кого-нибудь':'Мыльница на клавише 9');return}const p=ui.sheet('Альбом',i===undefined?`На плёнке ${kadr(S.film.length)}, все удачные`:S.film[i].w);p.classList.add('alb');
  if(i!==undefined){const f=S.film[i],g=el('figure');g.append(Object.assign(el('img'),{src:f.u,alt:f.t||f.w}));if(f.t)g.append(el('figcaption','',f.t));p.append(g);const r=el('div','row'),add=(t,q,k)=>{const b=el('button','go2'+(q?' q':''),t);b.onclick=k;r.append(b);return b};add('Все снимки',0,()=>album()).focus();if(S.film.length>1)add('Следующий',1,()=>album((i+1)%S.film.length));add('Порвать',1,()=>{S.film.splice(i,1);store.set('film',S.film);snd.noise(.4,{f:3200,f2:1500,q:.7,v:.1,a:.02});camUi();S.film.length?album():ui.close(true)});p.append(r);return}
  const g=el('div','albg');S.film.map((f,j)=>j).reverse().forEach(j=>{const f=S.film[j],b=el('button','ph');b.append(Object.assign(el('img'),{src:f.u,alt:'',loading:'lazy'}),el('span','',f.t?f.t+'. '+f.w:f.w));b.onclick=()=>album(j);g.append(b)});p.append(g);g.firstChild.focus()}
 function camInit(){const f=el('div');f.id='flash';document.body.append(f);const b=el('button');b.id='snap';b.type='button';b.setAttribute('aria-label','Открыть альбом');b.onclick=()=>{b.classList.remove('on');album(S.film.length-1)};$('hud').append(b);
  const q=el('button');q.id='balb';q.type='button';q.hidden=true;q.append(el('kbd','','P'),el('span','','Альбом'));q.onclick=()=>album();$('hcur').append(q);
  const h=ui.hand.bind(ui);ui.hand=()=>{h();camUi()};const s=G.sip;G.sip=()=>G.hand?.id==='cam'?shoot():G.hand?.id==='yabl'?bite():G.hand?.id==='var'?0:s();
  addEventListener('keydown',e=>{if(!G.play||e.repeat||e.target.tagName==='INPUT')return;if(e.code==='KeyP'){if(!ui.open)album();else if($('panel').classList.contains('alb'))ui.close(true)}else if(!ui.open&&/^(Digit|Numpad)9$/.test(e.code))G.take('cam',1)});
  // подсказки про клавиши знают о девятой вещи
  const H=ui.hands.bind(ui);ui.hands=()=>{H();const t=$('panel').querySelector('.sub');if(t)t.textContent=t.textContent.replace('от 1 до 8','от 1 до 9')};const st=G.start;G.start=(...a)=>{st(...a);setTimeout(()=>{const t=$('tip');t.textContent=t.textContent.replace('1–8','1–9')},0)}}

 // ═══ солнце у стены ═══
 const MOK={x:47.2,z:-10.55},U={n:null,st:0,d:0,i:0,a:0},B0={n:null,t:-1,c:0,i:0};
 const sunXY=()=>G.mode===4?[56.3,10.35,-1.94]:[56.25,-10.5,0],lids=()=>$('lids')??(()=>{const e=el('div');e.id='lids';$('c').after(e);return e})();
 function sunGo(){const n=B0.n,p=G.p,s=n.x+(p.x<n.x?-.95:.95),day=G.mode>2;G.sit={x:s,z:n.z+(G.mode===4?-.1:.1),y:SW+.9,ox:p.x,oz:p.z,t0:G.t+9,sun:1};B0.t=0;B0.i=0;B0.c=.8;ui.replies(null);const e=lids();e.className='on'+(day?'':' no');snd.out?.gain.setTargetAtTime(snd.vol*.5,snd.ctx.currentTime,.5);
  later(2.2,()=>{if(G.sit?.sun)tell(n,['e_s3','e_s4','e_s6','e_s0','e_s2'][G.mode])});later(8.5,()=>{if(G.sit?.sun){tell(n,G.mode===3?'e_s1':G.mode===1?'e_s5':['e_s3','','e_s4','','e_s0'][G.mode]);E.stamp('solnce')}})}
 function sunT(dt){const n=B0.n;if(!n)return;const[x,z,w]=sunXY();if(n.x!==x||n.z!==z){n.x=x;n.z=z;n.yaw=n.yaw0=w;n.amb=null}n.sq=n.fc>G.t&&n.spT>G.t?0:1;if(B0.t<0)return;
  if(!G.sit?.sun){B0.t=-1;lids().className='';snd.out?.gain.setTargetAtTime(snd.vol,snd.ctx.currentTime,.3);G.snap=1;if(B0.d>7&&!B0.said){B0.said=1;later(.6,()=>ui.toast(...[['Белая ночь','Темнее не будет. Можно гулять дальше'],['Солнца не было','Но левой щеке показалось'],['Минус шесть и темно','Зато постояли с хорошим человеком'],['Плюс четыре веснушки','До сентября хватит, если не тратить'],['Последнее солнце','Оно правда тёплое, проверено'] ][G.mode]))}return}
  B0.t+=dt;B0.d=B0.t;const p=G.p,k=min(1,dt*2.4),s=G.mode===4?[-.916,.19,-.351]:G.mode===3?[.25,.74,.62]:[.25,.5,.62];p.yaw+=ang(atan2(s[0],-s[2])-p.yaw)*k;p.pit+=(Math.asin(s[1])*.8-p.pit)*k;
  if((B0.c-=dt)<0){B0.c=.35+random()*1.5;if(G.mode>2){const f=3300+random()*1500;for(let i=0;i<2+random()*3;i++)snd.tone(f,.06,{f2:f*(.8+random()*.4),v:.016,a:.008,dl:i*.1})}else if(G.mode===1)snd.noise(.03,{f:1800+random()*1500,q:4,v:.05})}}
 const sunH=o=>{const n=B0.n;if(n)hint(o,n.x,n.z,2.5,G.mode>2?'Подставить лицо солнцу':'Постоять с закрытыми глазами',sunGo,.6)};

 // ═══ пустить под зонт ═══
 function umbGo(){const n=U.n,h=G.hand;if(h?.id!=='umb')G.take('umb',1);if(G.hand.k!=='umb'){G.hand.k='umb';snd.noise(.22,{f:900,f2:300,v:.14});ui.hand()}G.umbT=0;U.st=1;U.d=0;U.i=0;U.off=0;U.a=G.p.yaw;U.x=G.p.x;U.z=G.p.z;n.sm=1;tell(n,'e_u0')}
 const umbBye=id=>{const n=U.n;tell(n,id);U.st=2;U.t=G.t;n.fc=G.t+3.2;later(3.4,()=>{if(U.st===2){n.walk=(sin(U.a)>0?-1:1)*1.35;n.ub=0;n.stay=0}})};
 function umbT(dt){const n=U.n,p=G.p;if(!n)return;if(G.mode!==1){if(U.st===1)G.zone==='street'&&ui.toast('Дождь кончился','Попутчица ушла по своим делам. Сухая');U.st=0;n.zone='off';n.walk=0;return}
  if(U.st===0){if(n.zone==='off'||n.walk||n.x!==MOK.x){n.zone='street';n.walk=0;n.x=MOK.x;n.z=MOK.z;n.yaw=n.yaw0=.35;n.k=n.k0='phone';n.hold='phone';n.amb=null}return}
  if(U.st===2){if(G.t-U.t>14&&hypot(n.x-p.x,n.z-p.z)>34&&hypot(MOK.x-p.x,MOK.z-p.z)>30)U.st=0;return}
  if(G.inside||G.zone!=='street'){if(G.inside)umbBye('e_ub');else U.st=0;return}
  const v=hypot(p.x-U.x,p.z-U.z);U.x=p.x;U.z=p.z;if(v<2)U.d+=v;if(v/dt>.5)U.a+=ang(atan2(p.vx,-p.vz)-U.a)*min(1,dt*5);n.k0='stand';n.hold=null;
  // идёт справа, под куполом; у стены перебирается на другую сторону
  U.s??=1;let tx=0,tz=0;for(const s of[U.s,-U.s]){tx=p.x+cos(U.a)*.74*s+sin(U.a)*.1;tz=p.z+sin(U.a)*.74*s-cos(U.a)*.1;if(E.free(tx,tz,.24)){U.s=s;break}}
  const dx=tx-n.x,dz=tz-n.z,d=hypot(dx,dz),sp=min(4.4,d*5.5),go=d>.05&&sp>.25;if(d>9)n.x=tx,n.z=tz;else if(go){n.x+=dx/d*sp*dt;n.z+=dz/d*sp*dt}n.y=E.floorY(n.x,n.z);n.k=sp>.4&&go?'walk':'stand';n.yaw0=n.k==='walk'?PI-atan2(dx/d*sp*.4+sin(U.a),-(dz/d*sp*.4-cos(U.a))):atan2(p.x-n.x,p.z-n.z);if(n.k==='walk'&&n.spT<G.t)n.fc=0;if((U.am=(U.am??0)+dt)>.35){U.am=0;n.amb=R().ambient([n.x,1.2,n.z],'street',n.amb??{})}
  const h=G.hand;if(h?.k!=='umb'){U.off+=dt;if(h?.k==='umbx'){if(!U.x1&&U.off>.8){U.x1=1;tell(n,'e_ux')}}else if(U.off>1.6&&!U.c1){U.c1=1;tell(n,'e_uc')}else if(U.off>14&&h?.k!=='umbx')umbBye('e_ub');return}U.off=0;U.c1=0;
  if(U.i===0&&U.d>12){U.i=1;tell(n,'e_u1')}else if(U.i===1&&U.d>30){U.i=2;tell(n,'e_u2')}else if(U.i===2&&U.d>52){U.i=3;E.stamp('zont');umbBye('e_u3')}}
 const umbH=o=>{const n=U.n;if(n&&U.st===0&&n.zone==='street')hint(o,n.x,n.z,2.8,'Пустить под зонт',umbGo,.8)};

 // ═══ потерянная варежка ═══
 const Y={...{st:0,t:0},...store.get('var',{})},LAY=[100.1,-8.75],RAIL=[104.8,SW+1.205,-10.05],vk=()=>G.mode===2?0:G.mode===1?1:2,VN=['Чья-то варежка','Чья-то перчатка','Чья-то панамка'];const ysave=()=>store.set('var',{st:Y.st===1?0:Y.st,t:Y.t,k:Y.k});
 function varUp(){Y.k=vk();Y.st=1;G.hand={k:'var'+Y.k,id:'var',n:VN[Y.k]};G.up=0;ui.hand();snd.noise(.12,{f:1500,q:.6,v:.05});ui.toast(VN[Y.k],Y.k<2?'Ещё не промокла. Надо повесить на видное место':'Детская, в горошек. Надо повесить на видное место')}
 function varHang(){Y.st=2;Y.t=Date.now();ysave();G.drop();snd.noise(.1,{f:1100,q:.7,v:.06});snd.tone(1500,.25,{f2:1450,v:.012,dl:.05});E.stamp('varezh');later(.4,()=>ui.toast('Висит','Теперь весь район знает, что она тут'));later(2.6,()=>react(RAIL[0],RAIL[2],9,['e_v0','e_v1','e_v2','e_v3'],'v'))}
 function varRead(){Y.st=4;Y.t=Date.now();ysave();snd.page();ui.toast('«Спасибо!»',Y.k<2?'«Вторая всё это время была дома. Одна. Конфета вам»':'«Мы полгорода обошли. Сева счастлив, хоть и обгорел. Конфета вам»',true);G.coins!==undefined&&later(1.2,()=>snd.clink?.())}
 function varT(){const p=G.p;if(Y.st===1&&G.hand?.id!=='var'){Y.st=0;return}const far=G.zone!=='street'||hypot(p.x-RAIL[0],p.z-RAIL[2])>26;if(!far)return;if(Y.st===2&&Date.now()-Y.t>45e3){Y.st=3;ysave()}else if(Y.st===4&&Date.now()-Y.t>18e4){Y.st=0;ysave()}}
 function varD(s){const p=G.p;if(G.zone!=='street'&&!G.inside||hypot(p.x-102,p.z+10)>45)return;Y.amb??=R().ambient([LAY[0],.6,LAY[1]],'street',{});Y.amr??=R().ambient([RAIL[0],1.3,RAIL[2]],'street',{});if(Y.m!==G.mode){Y.m=G.mode;Y.amb=Y.amr=null;return}
  if(Y.st===0){const y=E.floorY(...LAY),k=vk();put('var'+k,k<2?m4(LAY[0],y+.026,LAY[1],.6,-PI/2):m4(LAY[0],y+.074,LAY[1],.6),Y.amb);if(s.shadows.length<1750){s.shadows.push(LAY[0],y+.016,LAY[1],.75,1.5,.85,.22,.4+.14*sin(G.t*2.2));shade(s,LAY[0],y+.006,LAY[1],.14,.4)}}
  else if(Y.st===2){const w=sin(G.t*1.3)*.05;Y.k<2?put('var'+Y.k,m4(RAIL[0]-.004,RAIL[1]+.012,RAIL[2],-1.45,w,0),Y.amr):put('var2',m4(RAIL[0]-.02,RAIL[1]+.03,RAIL[2],-1.45,-.5+w,0),Y.amr)}
  else if(Y.st>2)put('zap',m4(RAIL[0]-.004,RAIL[1]+.0,RAIL[2],-1.45,sin(G.t*1.7)*.09,0,1.15),Y.amr)}
 const varH=o=>{if(Y.st===0&&G.hand?.id!=='var')hint(o,...LAY,2.1,'Поднять: '+VN[vk()].toLowerCase(),varUp,.7);else if(Y.st===1)hint(o,RAIL[0],RAIL[2],2.4,'Повесить на ворота',varHang,1.4);else if(Y.st===3)hint(o,RAIL[0],RAIL[2],2.4,'Прочитать записку',varRead,1.2)};
 function folkIn(){B0.n=E.add({x:56.25,z:-10.5,yaw:0,h:'m14',b:'m10',o:{hair:0xa39c92,top:0x6b6455},role:'sun',k:'stand'});B0.n.sm=.9;B0.n.y=SW;U.n=E.add({...MOK,yaw:.35,h:'f14',b:'f12',o:{top:0x8c3b46},role:'mok',k:'phone',hold:'phone'});U.n.y=SW;U.n.ub=0;U.n.zone='off';C.n=E.add({x:PK[0],z:PK[1],yaw:-PI/2,h:'m13',b:'m09',o:{hair:0x6a625a,top:0x39423a},role:'bom',k:'sitdrive',h2:.4});C.n.zone='off';C.st=0;home()}

 // ═══ бомбила на «шестёрке» ═══
 const PK=[103.9,-6.4],C={n:null,x:PK[0],z:PK[1],a:PI,v:0,st:0,t:0,s:0,i:0,k:0,hz:0,sw:0,sv:0,h:-PI/2,en:0},carW=(x,z)=>{const c=cos(C.a),s=sin(C.a);return[C.x+x*c+z*s,C.z-x*s+z*c]};
 const seat=()=>{const n=C.n,w=carW(-.17,-.36);n.x=w[0];n.z=w[1];n.y=-.06;n.yaw=n.yaw0=atan2(cos(C.a),-sin(C.a))};
 const home=()=>{C.st=0;C.x=PK[0];C.z=PK[1];C.a=PI;C.v=C.s=C.t=C.i=0;C.amb=null;C.n.amb=null;seat()};
 function carAsk(){const n=C.n;n.sm=.8;const d=tell(n,'e_b0'),R=(i,k)=>()=>{if(k)C.k=1;E.answer(i,SAY[i][1])};G.tk={n,st:0,till:G.t+d+22,a:[['До Троицкого моста. Сколько?',R('e_b1',1)],['А это через приложение?',R('e_b2',1)],['Спасибо, я пешком',R('e_b3')]]};ui.replies(G.tk.a.map(r=>r[0]),'Бомбила')}
 function carGo(){if(C.st)return;C.st=1;ui.fade(()=>{const p=G.p,n=C.n,k=min(200,G.coins??0);E.endTalk();if(k)E.pay(k);C.st=2;C.t=C.s=C.v=C.i=0;C.h=-PI/2;p.yaw=-PI/2-.1;p.pit=-.05;p.vx=p.vz=0;G.sit={car:1,x:p.x,z:p.z,y:.43,ox:p.x,oz:p.z,t0:G.t+99};G.ey=undefined;G.snap=2;snd.noise(.14,{f:170,q:.7,v:.4});snd.noise(.05,{f:900,q:1,v:.12,dl:.02});tell(n,k<200?'e_b5':'e_b4');
  // стартёр схватывает со второго раза
  for(let i=0;i<9;i++)snd.noise(.09,{f:210,q:2,v:.09,dl:1.3+i*.1});for(let i=0;i<11;i++)snd.noise(.09,{f:230+i*4,q:2,v:.1,dl:2.5+i*.095})})}
 const carOut=()=>{const p=G.p;G.sit=null;C.st=3;C.n.zone='off';p.x=C.x;p.z=-9;p.y=E.floorY(p.x,p.z,SW);E.unstick(p);G.ey=undefined;G.snap=2;snd.noise(.14,{f:170,q:.7,v:.4})};
 function carT(dt){const n=C.n,p=G.p;if(!n)return;
  if(C.st===3){n.zone='off';if(G.zone==='street'&&hypot(p.x-PK[0],p.z-PK[1])>14||G.zone!=='street')home(),C.st=0;return}
  if(G.mode>2&&C.st<2){n.zone='off';return}
  if(C.st<2){if(n.zone!=='street'){n.zone='street';seat()}if(G.zone!=='street'||G.inside)return;const dx=p.x-C.x,dz=p.z-C.z,d=hypot(dx,dz);if(!G.sit&&abs(dx)<2.38&&abs(dz)<1.05){const ex=2.38-abs(dx),ez=1.05-abs(dz);if(ex<ez)p.x+=Math.sign(dx)*ex;else p.z+=Math.sign(dz)*ez}
   if(d<13){const b=floor(G.t*2.8);if(b!==C.hz){C.hz=b;snd.noise(.018,{f:b%2?2600:1900,q:3,v:.05/(1+d*.3)})}if((C.en-=dt)<0){C.en=.13;snd.noise(.2,{f:88+random()*14,q:1.4,v:.12/(1+d*.35),a:.05})}
    if(d<6.5&&!C.told&&!G.tk&&p.z<C.z){C.told=1;snd.tone(415,.13,{v:.05,type:'square'});snd.tone(415,.16,{v:.05,dl:.22,type:'square'});n.fc=G.t+5;n.sm=.8}}return}
  // едем
  if(!G.sit?.car){C.st=3;n.zone='off';return}
  C.t+=dt;for(const k of['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown'])if(G.keys[k])G.keys[k]=0;G.joy=null;let tg=C.t>4.2?10.8:0;for(const o of G.veh)if(o.zn==='street'&&o.v<0&&abs(o.z+2.9)<1.4){const a=C.x-o.x;if(a>0&&a<o.L+10)tg=min(tg,abs(o.s)*(a<o.L+6?.8:1));else if(C.s<4&&a<0&&a>-o.L-8&&abs(o.s)>2)tg=0}
  const v0=C.v;C.v=max(0,C.v+clamp(tg-C.v,-5*dt,2.5*dt));C.s+=C.v*dt;C.x=PK[0]-C.s;const u=clamp(C.s/5.8,0,1),k=u<1?3.5*6*u*(1-u)/5.8:0;C.z=lerp(PK[1],-2.9,ss(0,1,u));C.a=atan2(-k,-1);const h=atan2(-1,-k);p.yaw+=ang(h-C.h);C.h=h;seat();
  const run=C.t>3.5,sh=run?.0016+C.v*.00035:0,w=carW(-.17,.36);p.x=C.x;p.z=C.z;p.vx=p.vz=0;Object.assign(G.sit,{x:w[0],z:w[1],y:.43+sin(G.t*37)*sh+sin(G.t*9.3)*sh*1.6,ox:C.x,oz:-9});
  // ёлочка качается от разгона и торможения
  C.sv+=(-(C.v-v0)/max(dt,.001)*.9-C.sw*46-C.sv*1.3+(run?sin(G.t*8.7)*.9:0))*dt;C.sw+=C.sv*dt;if(run&&(C.en-=dt)<0){C.en=.1;const g=C.v<3.4?C.v/3.4:C.v<7?.35+(C.v-3.4)/3.6*.65:.5+(C.v-7)/3.8*.5,f=74+g*88;snd.noise(.16,{f,q:1.8,v:.17,a:.03});snd.tone(f*.5,.15,{v:.045,a:.03,type:'sawtooth'});if(random()<.05)snd.noise(.06,{f:2600,q:6,v:.02})}
  if((C.am=(C.am??0)+dt)>.25){C.am=0;C.n.amb=R().ambient([C.x,1.2,C.z],'street',C.n.amb??{})}
  const L=[[11,'e_b6'],[50,'e_b7'],[96,'e_b8']][C.i];if(L&&C.s>L[0]){C.i++;tell(n,L[1])}
  if(C.s>132&&!C.end){C.end=1;ui.fade(()=>{C.end=0;if(C.st!==2)return;G.sit=null;C.st=3;n.zone='off';G.travel('troi',1);G.ey=undefined;E.stamp('bomb');G.hand={k:'yabl',id:'yabl',n:'Яблоко с дачи',bites:4};G.up=0;ui.hand();later(.7,()=>ui.toast('Троицкий мост','Шестёрка мигнула аварийкой и уехала. Яблоко осталось'))})}}
 function carD(s){if(G.zone!=='street'||C.st===3||G.mode>2&&C.st<2||hypot(G.p.x-C.x,G.p.z-C.z)>95)return;if(!C.amb||C.st===2&&(C.fr=(C.fr??0)+1)%5===0)C.amb=R().ambient([C.x,1.1,C.z],'street',C.amb??{});if(C.am0!==G.mode){C.am0=G.mode;C.amb=null;return carD(s)}
  const M4=m4(C.x,0,C.z,C.a);put('zhig',M4,C.amb);if(C.st<2)put('zhigs',M4,C.amb);if(C.st<2&&floor(G.t*2.8)%2===0){put('zhigb',M4,C.amb);for(const x of[2.5,-2.5]){const w=carW(x,0);if(s.shadows.length<1750)s.shadows.push(w[0],.02,w[1],1.25,1.5,.7,.12,.3)}}const e=carW(.122,0);put('elka',m4(e[0],1.212,e[1],C.a,0,C.st===2?clamp(C.sw,-.7,.7):0),C.amb);for(const x of[-1.2,0,1.2]){const w=carW(x,0);shade(s,w[0],.0,w[1],1.15,.5)}const f=carW(4.6,0);if(s.shadows.length<1750)s.shadows.push(f[0],.02,f[1],2.1,1.2,1.0,.7,.2)}
 const carH=o=>{if(C.st||G.mode>2||G.tk?.n===C.n)return;const w=carW(-.1,.95);hint(o,w[0],w[1],2.1,C.k?'Сесть к бомбиле, 200 ₽':'Поговорить с бомбилой',C.k?carGo:carAsk,1)};
 function bite(){const h=G.hand;if(G.anim)return;G.anim={k:'sip',t:0,d:1.4};later(.62,()=>{snd.noise(.07,{f:2300,q:.8,v:.2});snd.noise(.1,{f:1300,q:.7,v:.12,dl:.05});if(--h.bites<=0){later(.5,()=>{G.drop();ui.toast('Яблоко съедено','Огрызок отдайте голубям. Они у Маяковского')})}})}

 // ═══ общее ═══
 const shade=(s,x,y,z,r,a)=>{if(s.shadows.length<1752)s.shadows.push(x,y+.012,z,r,0,0,0,a)};
 function hook(){if(on)return;on=1;
  // губы двигаются и у тех, чьи слова ещё не записаны
  const sp=snd.speak.bind(snd),lip=snd.lip.bind(snd);snd.speak=(id,n)=>{const r=sp(id,n);if(n)n.mum=!r;return r};snd.lip=n=>n.mum?undefined:lip(n);
  G.golubi=(x,z)=>{if(F.seen&&F.b.length&&G.t-F.up>4)scatter(x,z)};// снежок упал рядом
  const f=G.frame;G.frame=(dt,test)=>{if(G.play&&!test){due();flockT(dt);sunT(dt);umbT(dt);varT();carT(dt)}return f(dt,test)};
  const r=R(),d=r.frame.bind(r);r.frame=s=>{if(G.play){flockD(s);camHold(s);varD(s);carD(s)}S.shot?photo(s,d):d(s)};
  camInit()}
 return{
  people(){G=window.G;hook();folkIn()},
  targets(o){if(G.sit?.sun&&o[0])o[0].t='Открыть глаза';if(G.sit?.car)return C.end?[]:[{t:'Остановите здесь',f:carOut,s:0}];if(G.ride||G.sit||G.inside||G.zone!=='street')return o;const n=o.length;flockH(o);{const own=[B0.n,U.n,C.n];for(let i=o.length;i--;)if(o[i].t==='Поговорить'&&own.some(q=>q&&hypot(q.x-o[i].x,q.z-o[i].z)<.05))o.splice(i,1)}sunH(o);umbH(o);varH(o);carH(o);return o.length>n?o.sort((a,b)=>a.s-b.s):o},
  make(id){return id==='cam'?{k:'cam',id,n:'Мыльница, '+kadr(left())}:null}}
}
