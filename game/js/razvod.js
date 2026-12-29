// Разводка Троицкого моста: табло, мигалки, дежурные, шлагбаумы, подъём крыла, сухогруз, сведение.
// Размеры и само крыло — razvod_geo.js, поворот — uHg в шейдере мира. График 1:20–4:50 — навигация 2019 года.
import {STAMPS} from './data.js';import {M} from './mesh.js';import {RZ,lineY} from './razvod_geo.js';import {handPt} from './folk.js';import {randomPerson} from './cast.js';import {polS} from './plosh.js';
const {sin,cos,min,max,abs,hypot,atan2,sqrt,floor,round,random,PI,exp}=Math;const BX=4000,WY=-8.6,X=x=>BX+x,cl=(x,a=0,b=1)=>min(b,max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},pick=a=>a[random()*a.length|0];
STAMPS.push(['razvod','Увидеть разводку Троицкого']);
// ── точечные буквы табло: пять на семь, строка — число ──
const F={0:[14,17,19,21,25,17,14],1:[4,12,4,4,4,4,14],2:[14,17,1,6,8,16,31],3:[31,2,4,2,1,17,14],4:[2,6,10,18,31,2,2],5:[31,16,30,1,1,17,14],6:[6,8,16,30,17,17,14],7:[31,1,2,4,8,8,8],8:[14,17,17,14,17,17,14],9:[14,17,17,15,1,2,12],':':[0,4,4,0,4,4,0],'–':[0,0,0,31,0,0,0],А:[14,17,17,31,17,17,17],Б:[31,16,16,30,17,17,30],В:[30,17,17,30,17,17,30],Д:[6,10,10,10,10,31,17],Е:[31,16,16,30,16,16,31],З:[14,17,1,6,1,17,14],И:[17,17,19,21,25,17,17],Й:[21,17,19,21,25,17,17],К:[17,18,20,24,20,18,17],М:[17,27,21,21,17,17,17],Н:[17,17,17,31,17,17,17],О:[14,17,17,17,17,17,14],П:[31,17,17,17,17,17,17],Р:[30,17,17,30,16,16,16],С:[14,17,16,16,16,17,14],Т:[31,4,4,4,4,4,4],Ц:[18,18,18,18,18,31,1]};
function dots(m,s,p,k=.74,z=0){const w=(s.length*6-1)*p;[...s].forEach((c,i)=>{const g=F[c];if(!g)return;for(let r=0;r<7;r++)for(let b=0;b<5;b++)if(g[r]>>(4-b)&1)m.quad([-w/2+(i*6+b)*p,(6-r-3.5)*p,z],[p*k,0,0],[0,p*k,0],9)})}
const AMB=0xffa630,RED=0xff3b1e,W_={raz:['РАЗВОДКА',RED,.043],tro:['ТРОИЦКИЙ',AMB,.043],sch:['1:20–4:50',AMB,.036],op:['РАЗВЕДЕН',RED,.043],till:['ДО 4:50',AMB,.046],cl:['СВОДИМ',AMB,.05]};
// ── сухогруз: длина 110, ширина 13, надстройка на корме; нос смотрит в +z, вода — ноль ──
const HB=z=>z>33?6.5*sqrt(max(0,1-((z-33)/22.2)**2)):z<-46?6.5-1.5*((-46-z)/9)**2:6.5,HD=z=>2.5+(z>30?2.3*((z-30)/25)**2:0)+(z<-36?.9:0);
function ship(m){const Z=[];for(let z=-55;z<33;z+=5.5)Z.push(z);for(let i=0;i<=12;i++)Z.push(33+22*(1-Math.pow(1-i/12,1.7)));
 for(const s of[-1,1])for(const[y0,y1,k0,k1,c]of[[-.6,.55,.93,.97,0x4a201b],[.55,1,.97,1,0x14171b]]){m.set(M.GLOSS,c);const b=m.n;Z.forEach((z,i)=>{const zz=Z[min(i+1,Z.length-1)],za=Z[max(0,i-1)],dz=zz-za||1,db=(HB(zz)-HB(za))/dz;for(const q of[0,1]){const y=q?(y1===1?HD(z):y1):y0,w=HB(z)*(q?k1:k0)*(z>40&&!q?.86:1);m.v(s*w,y,z,s,z>40?-.25:-.04,-db,z,y)}});for(let i=0;i<Z.length-1;i++){const a=b+i*2;s>0?(m.tri(a,a+1,a+3),m.tri(a,a+3,a+2)):(m.tri(a,a+3,a+1),m.tri(a,a+2,a+3))}}
 m.set(M.GLOSS,0x14171b);m.quad([5,-.6,-55],[-10,0,0],[0,4,0],3);
 // пена вдоль борта и усы от носа: неровная кромка у самой воды
 const foam=(c,f,z0,z1,n)=>{m.set(M.SMOOTH,c);for(const s of[-1,1]){const b=m.n;for(let i=0;i<=n;i++){const z=z0+(z1-z0)*i/n,[a,w]=f(z,i);m.v(s*a,.035,z,0,1,0,0,z);m.v(s*(a+w),.03,z,0,1,0,w,z)}for(let i=0;i<n;i++){const k=b+i*2;s>0?(m.tri(k,k+2,k+3),m.tri(k,k+3,k+1)):(m.tri(k,k+3,k+2),m.tri(k,k+1,k+3))}}};
 const wob=i=>.5+.5*sin(i*2.4)*cos(i*.83+1);foam(0xaab4b6,(z,i)=>[HB(z)*.93,.18+.5*wob(i)*(z>36?1.5:z<-44?1.6:.7)],-55,54.6,96);foam(0x8f9ca2,(z,i)=>{const d=54-z;return[HB(z)*.93+.5+d*.17,max(.02,(.7-d*.012)*wob(i*1.7))]},4,53,70);foam(0x8f9ca2,(z,i)=>{const d=-55-z;return[4.2+d*.09-wob(i)*.7,max(.02,(1.5-d*.03)*wob(i*1.3+2))]},-55,-100,60);
 // палуба, фальшборт, крышки трюмов
 m.set(M.GLOSS,0x4c3128);{const b=m.n;Z.forEach(z=>{const y=HD(z)-.75;m.v(-HB(z)+.05,y,z,0,1,0,0,z);m.v(HB(z)-.05,y,z,0,1,0,9,z)});for(let i=0;i<Z.length-1;i++){const a=b+i*2;m.tri(a,a+2,a+3);m.tri(a,a+3,a+1)}}
 for(let i=0;i<4;i++){const z=-33+i*16.2;m.set(M.GLOSS,0x59615f);m.box(-4.7,1.7,z,4.7,3.5,z+15,'xXzZ',3);m.set(M.GLOSS,0x6d7672);m.box(-4.95,3.5,z-.2,4.95,3.85,z+15.2,'xXyYzZ',3);m.set(M.GLOSS,0x4c5452);for(let k=1;k<5;k++)m.box(-4.9,3.85,z+k*3-.12,4.9,4.0,z+k*3+.12,'xXYzZ',5)}
 // леера и бак
 m.set(M.GLOSS,0xb9bdb8);for(const s of[-1,1]){const p=[],q=[];for(let z=-54;z<=54;z+=4){const x=s*(HB(z)-.12);p.push([x,HD(z)+.55,z]);q.push([x,HD(z)+.28,z]);m.tube([[x,HD(z)-.1,z],[x,HD(z)+.55,z]],.025,3)}m.tube(p,.028,4);m.tube(q,.018,3)}
 m.set(M.GLOSS,0x343a3a);for(const s of[-1,1])m.cyl(s*1.6,HD(44)-.75,44,.55,1.1,10);m.set(M.GLOSS,0xd5d3c8);m.tube([[0,3.6,40],[0,11.4,40]],.11,6);m.tube([[-1.2,9.2,40],[1.2,9.2,40]],.05,4);
 // надстройка на корме
 const WH=0xd9d8cf;m.set(M.GLOSS,WH);m.box(-5.7,2.6,-52,5.7,5.4,-37.4,'xXzZ',3);m.box(-5.1,5.4,-50.6,5.1,8.0,-38.6,'xXzZ',3);m.box(-4.3,8.0,-46.6,4.3,10.6,-39.4,'xXzZ',3);m.set(M.GLOSS,0x7a8785);m.box(-6.1,5.3,-52.4,6.1,5.45,-37,'xXyYzZ',3);m.box(-6.3,7.9,-51,6.3,8.06,-38.2,'xXyYzZ',3);m.box(-4.7,10.6,-47,4.7,10.78,-39,'xXyYzZ',3);
 m.set(M.GLOSS,0x1d2f52);m.box(-1.7,8.0,-51.2,1.7,11.7,-48.2,'xXYzZ',2);m.set(M.GLOSS,0xc9c6ba);m.box(-1.72,10,-51.22,1.72,10.7,-48.18,'xXzZ',2);m.set(M.GLOSS,WH);m.tube([[0,10.7,-44.5],[0,16.2,-44.5]],.12,6);m.tube([[-1.7,13.4,-44.5],[1.7,13.4,-44.5]],.05,4);m.box(-1.1,12.0,-44.65,1.1,12.2,-44.35,'xXyYzZ',2);
 // окна: часть горит
 m.set(M.GLOSS,0x0c1014);m.quad([-4.1,9.05,-39.37],[8.2,0,0],[0,1.05,0],3);for(const s of[-1,1])m.quad(s>0?[4.33,9.05,-39.7]:[-4.33,9.05,-46],[0,0,-s*6.3],[0,1.05,0],3);m.set(M.EMIT,0x7fc6a0,.12);m.quad([-1.2,9.1,-39.35],[.9,0,0],[0,.35,0],2);
 const lit=[1,0,0,1,1,0,1,0,0,0,1,0,1,1,0,0,1,0,0,1,0,1];let k=0;const win=(o,u)=>{const on=lit[k++%22];on?m.set(M.EMIT,k%3?0xffd092:0xffe6c0,.3):m.set(M.GLOSS,0x11161b);m.quad(o,u,[0,.62,0],2)};
 for(const s of[-1,1])for(const[x,y,z0,n]of[[5.72,3.7,-38.9,5],[5.12,6.4,-39.9,4]])for(let i=0;i<n;i++)win([s*x,y,z0-i*2.7+(s>0?0:-.8)],[0,0,-s*.8]);for(const x of[-4,-1.6,.8,3.2]){win([x,3.7,-37.36],[.8,0,0]);win([x,6.4,-38.56],[.8,0,0]);win([x+.8,3.7,-52.04],[-.8,0,0])}
 // имя на скулах и корме
 m.set(M.SMOOTH,0xe9e7de);for(const s of[-1,1]){m.push().T(s*6.56,1.72,22).RY(s*PI/2);dots(m,'ПОРЕБРИК',.13,1.02);m.pop()}m.push().T(0,1.9,-55.03).RY(PI);dots(m,'ПОРЕБРИК',.12,1.02);m.pop();
 m.set(M.EMIT,0xfff1d6,.8);m.sphere(0,11.5,40,.11,6);m.sphere(0,16.3,-44.5,.11,6);m.sphere(0,4.3,-54.7,.1,6);m.set(M.EMIT,0xff2a18,.8);m.sphere(4.75,9.2,-41,.12,6);m.set(M.EMIT,0x22ff7a,.8);m.sphere(-4.75,9.2,-41,.12,6)}
// огни судна: место в своих осях, цвет, размер ореола
const SHL=[[0,11.5,40,2.4,2.2,1.9,2.6],[0,16.3,-44.5,2.4,2.2,1.9,2.6],[0,4.3,-54.9,2,1.9,1.7,1.8],[4.85,9.2,-41,2.6,.25,.12,2.2],[-4.85,9.2,-41,.12,2.4,.8,2.2],[3.4,7.6,-36.6,1.7,1.35,.8,2.6],[-3.4,7.6,-36.6,1.7,1.35,.8,2.6],[0,5.2,-52.6,1.5,1.2,.7,2.2]];
// путь: прямо через разводной пролёт, дальше уходит к середине реки
const shX=z=>-241+66*ss(105,330,-z)+50*ss(105,330,z);
export function razvodProps(P,m){
 // стойка шлагбаума: тумба, мачта с двумя мигалками и «кирпичом»
 P('rz_post',()=>{m.set(M.GLOSS,0xc9ccc6);m.rbox(-.2,0,-.2,.2,1.12,.2,.02,1);m.set(M.GLOSS,0xb3241c);for(const y of[.18,.52,.86])m.box(-.203,y,-.203,.203,y+.14,.203,'xXzZ',1);m.set(M.GLOSS,0x34393a);m.cyl(0,1.12,0,.05,1.9,8);m.box(-.42,2.72,-.03,.42,2.78,.03,'xXyYzZ',1);for(const s of[-1,1]){m.set(M.GLOSS,0x17191a);m.push().T(s*.32,2.98,0);m.lathe([[.05,-.2],[.13,-.16],[.13,-.1],[.1,-.08]],10);m.pop()}
  for(const s of[-1,1]){m.push().T(0,2.32,s*.056);if(s<0)m.RY(PI);m.set(M.GLOSS,0xc21f1a);const f=(r,z)=>m.fan(Array.from({length:22},(_,i)=>[cos(i/22*2*PI)*r,sin(i/22*2*PI)*r]),z,1);f(.3,0);m.set(M.GLOSS,0xf1efe8);m.box(-.21,-.05,.001,.21,.05,.004,'Z',1);m.pop()}});
 P('rz_am',()=>{m.set(M.EMIT,0xff9416,.9);m.sphere(0,0,0,.105,12,.13)});
 // сигнал на кончике крыла: пока идёт — красный, встало — зелёный (так на снимках)
 P('rz_nr',()=>{m.set(M.EMIT,0xff2414,.9);m.sphere(0,0,0,.09,8)});P('rz_ng',()=>{m.set(M.EMIT,0x25ff86,.9);m.sphere(0,0,0,.09,8)});
 // стрелы: красно-белые, с тремя красными огоньками
 const arm=(L,n)=>{const w=L/n;for(let i=0;i<n;i++){m.set(M.GLOSS,i%2?0xf0eee8:0xc4211b);const h=.075-.02*i/n;m.box(i*w,-h,-.03,(i+1)*w,h,.03,i===n-1?'XyYzZ':'yYzZ',1)}m.set(M.GLOSS,0x3a3f40);m.box(-.55,-.12,-.06,0,.12,.06,'xXyYzZ',1)};
 P('rz_arm',()=>{arm(8,16);m.set(M.EMIT,0xff2414,.8);for(const x of[2.6,5.2,7.8])m.sphere(x,.12,0,.045,6)});
 P('rz_arm2',()=>{arm(2.1,5);m.set(M.EMIT,0xff2414,.8);m.sphere(1.9,.1,0,.04,6)});
 // табло на мачте
 P('rz_sign',()=>{m.set(M.GLOSS,0x3a4042);m.cyl(0,0,-.12,.075,4.55,10);m.box(-.2,0,-.32,.2,.05,.08,'xXYzZ',1);m.set(M.GLOSS,0x1b1e20);m.rbox(-1.2,3.05,-.06,1.2,4.35,.08,.02,1);m.set(M.SMOOTH,0x060707);m.quad([-1.12,3.13,.083],[2.24,0,0],[0,1.14,0],1);m.set(M.GLOSS,0x1b1e20);m.box(-1.2,4.35,.0,1.2,4.38,.24,'xXyYzZ',1)});
 for(const k in W_)P('rz_'+k,()=>{m.set(M.EMIT,W_[k][1],.52);dots(m,W_[k][0],W_[k][2])});
 for(const d of'0123456789:')P('rz_'+(d===':'?'c':d),()=>{m.set(M.EMIT,AMB,.52);dots(m,d,.058)});
 // жилет: две светящиеся полосы по груди и две через плечи; жезл
 P('rz_band',()=>{m.set(M.SMOOTH,0xf2f4ee,1);const r=(y,a,b,h)=>{const p=(i,q)=>{const g=i/28*2*PI;return[cos(g)*a,y+q*h,sin(g)*b]};const s=m.n;for(let i=0;i<=28;i++)for(const q of[0,1]){const g=i/28*2*PI;m.v(...p(i,q),cos(g)*b,0,sin(g)*a,i*.05,q*h)}for(let i=0;i<28;i++){const k=s+i*2;m.tri(k,k+1,k+3);m.tri(k,k+3,k+2)}};r(0,1,1,1)});
 P('rz_zh',()=>{m.set(M.GLOSS,0x17191a);m.cyl(0,-.1,0,.017,.16,8);m.set(M.EMIT,0xff3a1c,.6);m.lathe([[.021,.06],[.021,.33],[.012,.36],[0,.365]],10)});
 // телефон зрителя: на экране тот же мост; l — держат поперёк, p — стоймя
 for(const[k,W,H]of[['rz_tell',.074,.036],['rz_telp',.036,.074]])P(k,()=>{m.set(M.GLOSS,0x121314);m.rbox(-W,-H,-.004,W,H,.004,.003);const w=W-.003,h=H-.003,e=(c,a)=>m.set(M.EMIT,c,a??.35),q=(x,y,a,b,z)=>m.quad([x,y,z],[a,0,0],[0,b,0],1),L=[[-1,-.34,.28,0x3a3c4c],[-.34,-.06,.45,0xd99a5a],[-.06,.3,.35,0xb98a94],[.3,1,.3,0x6d7698]];for(const[a,b,,c]of L){e(c);q(-w,a*h,2*w,(b-a)*h,.0045)}
  const g=min(w,h);e(0x17161a);const n=m.n,z=.0052,P=[[-.62*g,-.36*h],[-.2*g,-.36*h],[.34*g,.62*g],[.16*g,.72*g]];for(const[x,y]of P)m.v(x,y,z,0,0,1,x,y);m.tri(n,n+1,n+2);m.tri(n,n+2,n+3);q(-w,-.42*h,w*.62,.07*h,z);q(.42*w,-.42*h,.58*w,.06*h,z);e(0xfff3d8);{const n=m.n,z=.0058;for(const[x,y]of[[-.2*g,-.36*h],[-.13*g,-.36*h],[.39*g,.6*g],[.34*g,.62*g]])m.v(x,y,z,0,0,1,x,y);m.tri(n,n+1,n+2);m.tri(n,n+2,n+3)}
  e(0xff3b2a);m.push().T(W>H?.82*w:0,W>H?0:-.82*h,.006);m.fan(Array.from({length:10},(_,i)=>[cos(i*PI/5)*.0045,sin(i*PI/5)*.0045]),0,1);m.pop()});
 P('rz_ship',()=>ship(m));
}
// ── о чём говорят у перил, пока разводят. Люди и реплики вымышлены; клипы голоса — rz0, ответы rz0b и rz0c ──
// голоса: f0 бойкая, f1 низкая ироничная, f2 спокойная; m0 лёгкий тенор, m1 усталый баритон, m2 театральный. Первая буква — пол
export const RZ_TALK=[
['f2','Я живу на Петроградской. Вон окно, видно отсюда.',[['Свет горит','Горит. Там муж спрашивает, где я. А я вот, машу.'],['Как же вы теперь?','Как все. До пяти гуляю, потом сразу на работу.']]],
['m0','Приехал из Перми. Думал, поднимется середина. А поднимается край.',[['Обидно?','Нет, удобно. Я как раз с краю стою.'],['Середина у Дворцового','Вот. Значит, завтра опять не спать.']]],
['f1','Тише. Сейчас рельсы встанут.',[['И что будет?','Ничего. Рельсы в небо. Я каждый год реву.'],['Трамваю туда можно?','Можно. Но один раз.']],'warn bar up'],
['m0','Двадцать минут снимал. Оказалось, себя.',[['Покажете?','Тут ухо. А тут мост в очках отражается. Вот, неплохо же.'],['Переснимите','Завтра в час двадцать. У них всё по расписанию.']]],
['m2','Таксист сказал: успеем.',[['И где он?','На той стороне. Звонит, говорит, красиво.'],['Можно через другой мост','Пока доедем, и его разведут. Они сговорились.']]],
['f0','Ради одного сухогруза весь город пополам.',[['Что он везёт?','Щебень. Наверное, на поребрики.'],['Зато красиво','Конечно. Щебень, ночь, розовое небо. Хоть замуж.']]],
['m2','Первый раз трезвым смотрю.',[['И как?','У него, оказывается, одно крыло. Я всегда видел два.'],['Поздравляю','Спасибо. За гранит держусь по привычке.']]],
['f1','Мы с ним тут познакомились. Он не успел на ту сторону.',[['И где он сейчас?','На той стороне. Опять не успел.'],['Красивая история','Мост красивый. История обычная, с ипотекой.']]]];
// дежурные: 0–4 на весь мост, 5–10 пока сведён, 11–12 предупреждение, 13–17 закрыто, 18–20 увести с крыла
const DUTY=['Граждане, мост разводим. Проходим, на крыле не стоим.','Разводим! Кому на ту сторону — бегом.','Пошёл.','Сводим. Пять минут терпения.','Проходите. Доброе утро.',
 'Зимой не разводим, лёд. С десятого апреля приходите.','Ну стойте. Только не на крыле.','Ночью. В час двадцать. Сейчас он просто мост.','В час двадцать, как всегда. До конца ноября разводим.','В час двадцать. Сведём без десяти пять.','Тогда до пяти гуляете на той стороне. Там тоже люди живут.',
 'Разводим. За шлагбаум отойдите, оттуда всё видно.','Перебежать успеете. Обратно — утром.',
 'На тот берег? Не успели. Сведём без десяти пять.','На Петроградскую? Не успели. Сведём без десяти пять.','Правильно. Полгорода так познакомилось.','Правильно. Набережная до утра ваша.','Быстрее — вплавь. Не советую.',
 'Вы на крыле стоите, а оно сейчас поедет. Вас на какую сторону вывести?','Вот тут стойте. Отсюда и встанет.','Стойте тут. Обратно теперь утром.'];
// возгласы, когда крыло пошло
const OH=[['m0','Поехал! Снимай, снимай.'],['f2','Каждый год смотрю. Каждый год как первый раз.'],['f0','Только не вертикально. А, снимай как хочешь.'],['m2','Рельсы прямо в небо. Красота.']];
// всё, что произносят вслух: id клипа → голос и текст
export const SAY={};RZ_TALK.forEach((q,i)=>{SAY['rz'+i]=[q[0],q[1]];q[2].forEach((r,j)=>SAY['rz'+i+'bc'[j]]=[q[0],r[1]])});DUTY.forEach((t,i)=>SAY['rz_d'+i]=['m1',t]);OH.forEach((q,i)=>SAY['rz_u'+i]=q);
// где стоят зрители: вдоль гранита по обе стороны моста и у шлагбаумов
const ROW=[[-294.65,13.5],[-294.6,15.1],[-294.65,16.9],[-301.2,24.4],[-301.3,26.2],[-301.2,29.4],[-301.35,31.8],[-301.2,35],[-302.2,43.6],[-302.2,46],[-294.65,-13.9],[-294.6,-16.4],[-301.25,-25.2],[-301.3,-29],[-304.8,-44]];
// как к ним идут: тротуаром у дома, через переходы, между столбов
const PUT={'-1':[[-326,-35.4],[-323.6,-31.2],[-323.2,-23.5],[-323.2,-20.7],[-320,-18.9],[-305.4,-19.4]],1:[[-326,35.7],[-323.6,33.9],[-322.1,30.5],[-321.9,25],[-320.7,21.9],[-306.5,21.2]]};
const EZ=u=>{const r=.1;return u<=0?0:u>=1?1:u<r?u*u/(2*r*(1-r)):u>1-r?1-(1-u)**2/(2*r*(1-r)):(u-r/2)/(1-r)};
const T_={warn:21,up:52,down:40};
export function razvod(H){const{G,R:gR,ui,snd,add,say,speak,endTalk,answer,stamp,m4,toWorld,BOX,AREA,PN,veh}=H;
 const Z={st:'idle',t:0,a:0,w:0,next:75,arm:0,red:0,n:0,sz:null,go1:0,clk:'01:16',crowd:[],duty:[]};const shut=[X(RZ.s)-.2,-13,X(RZ.n)+.2,13];
 const lock=on=>{const i=BOX.indexOf(shut);if(on&&i<0)BOX.push(shut);if(!on&&i>=0)BOX.splice(i,1)};
 // шлагбаумы: тумбы у тротуаров
 for(const s of[-1,1]){for(const x of[RZ.s,RZ.n])BOX.push([X(x)-.2,s*9.05-.2,X(x)+.2,s*9.05+.2])}
 for(const[x,d]of[[RZ.s,-1],[RZ.n,1]])for(const s of[-1,1])BOX.push([X(x)+d*1.9-.1,s*9.04-.1,X(x)+d*1.9+.1,s*9.04+.1]);
 const pin={n:'Дежурный: когда разводят?',c:'tr',z0:'br',x:X(-265.4),z:-9.2,y:2.5,R:26};PN.push(pin);
 const inside=(x,z=0,r=0)=>x>shut[0]-r&&x<shut[2]+r&&abs(z)<13,on=()=>G.zone==='br'&&!G.inside,near=(d=80)=>1/(1+(hypot(G.p.x-X(RZ.hx),G.p.z)/d)**2),calm=()=>G.mode<2;
 const set=st=>{Z.st=st;Z.t=0};
 // ── голос ──
 const far=(n,r)=>!n||hypot(n.x-G.p.x,n.z-G.p.z)>r,txt=id=>SAY[id][1];
 // крикнуть, не прерывая чужой разговор и не отворачиваясь от моста
 const call=(n,id)=>{if(!n)return;if(G.tk||far(n,32))say(n,txt(id),6);else{speak(n,id,txt(id));n.fc=0}};
 const cry=(a,b=a)=>{const k=G.p.x>X(-241)?1:0;[a,b].forEach((id,i)=>{const n=Z.duty[i];if(i===k)call(n,id);else if(n)say(n,txt(id),6)})};
 const oh=(i,ms)=>setTimeout(()=>{const id='rz_u'+i,v=SAY[id][0],n=Z.st==='up'&&Z.crowd.filter(n=>n.rz&&n.g===v[0]&&(n.vo??v)===v&&!far(n,24)).sort((a,b)=>hypot(a.x-G.p.x,a.z-G.p.z)-hypot(b.x-G.p.x,b.z-G.p.z))[0];if(n){n.vo=v;call(n,id)}},ms);
 const tell=(n,id)=>{if(!far(n,4.4))return speak(n,id,txt(id));const d=speak(null,id,txt(id));ui.line('Дежурный',txt(id),d);return d};
 // ── ход разводки ──
 function go(soft){if(Z.st!=='idle')return;Z.n++;Z.led=Z.s1=Z.lead=0;Z.sz=null;Z.go1=1;set('warn');gather();snd.tone(1180,.5,{v:.05,f2:1180,type:'triangle'});ui.toast('01:16',soft??(G.p.x>X(-200)?'Сейчас разведут Троицкий. Крыло у берега Летнего сада':'Сейчас разведут Троицкий'),true)}
 // разом к утру: корабль прошёл, крыло уже опускается
 function morning(){endTalk();ui.fade(()=>{Z.sz=null;Z.go1=0;set('down');Z.t=T_.down*.6;G.snap=2;ui.line('04:50',G.p.x>X(-240)?'Три с половиной часа на Петроградской. Считайте, пожили.':'Три с половиной часа у парапета. Рассвело, хотя толком и не темнело.')})}
 function reset(){Z.a=Z.arm=Z.red=Z.lead=Z.go1=0;Z.sz=null;lock(0);box(0);leave(1);set('idle');Z.w=0;Z.next=240}
 // увести с крыла: вежливо, но без вариантов остаться
 const side=s=>{const p=G.p;Z.lead=-1;endTalk();ui.fade(()=>{const z=p.z<0?-10.1:10.1;Object.assign(p,{x:X(s<0?-273.9:-211.1),z,yaw:s<0?PI/2:-PI/2,pit:.05,vx:0,vz:0});G.sit=null;H.unstick(p);G.snap=2;lock(1);tell(Z.duty[s<0?0:1],s<0?'rz_d19':'rz_d20')})};
 function lead(){Z.lead=G.t+9;endTalk();const a=[['К Летнему саду',()=>side(-1)],['К Петропавловке',()=>side(1)]];G.tk={n:null,x:G.p.x,z:G.p.z,st:0,till:G.t+20,a,rz:1};ui.replies(a.map(q=>q[0]),'Дежурный');tell(null,'rz_d18')}
 const busy=()=>veh.some(q=>q.zn==='br'&&q.x+q.L>shut[0]+.3&&q.x-q.L<shut[2]-.3);
 function step(dt){const p=G.p,was=Z.st;Z.t+=dt;const here=inside(p.x,p.z)&&!G.ride;
  if(Z.st==='idle'){if(G.mode===0&&G.play&&!G.ride&&!G.hr&&!G.tk&&!G.sit&&!ui.open&&(Z.w+=dt)>Z.next)go();return}
  if(Z.st==='up')G.hail=max(G.hail,5);G.modeT=min(G.modeT,200);if(!calm()&&Z.st!=='abort'){set('abort');Z.a0=Z.a;Z.ar0=Z.arm;Z.lead=0;if(G.tk?.rz)endTalk()}
  if(Z.st==='warn'){Z.red=Z.t>12?1:0;if(Z.t>2.2&&!Z.s1){Z.s1=1;cry('rz_d0','rz_d1')}if(Z.t>T_.warn){if(here&&!Z.lead)lead();else if(here&&Z.lead>0&&G.t>Z.lead)side(p.x<X(-241)?-1:1);if(!here&&!busy()){Z.lead=0;if(G.tk?.rz)endTalk();lock(1);set('bar')}else if(!here&&Z.t>T_.warn+26)for(const q of veh)if(q.zn==='br'&&inside(q.x)){q.x=X(q.v>0?-200:-290);q.s=q.v}}}
  else if(Z.st==='bar'){Z.arm=ss(0,3.4,Z.t);if(Z.t>5.2){box(1);set('up');cry('rz_d2');snd.noise(.5,{f:160,f2:70,q:1.2,v:.3*near(),a:.01})}}
  else if(Z.st==='up'){Z.a=RZ.max*EZ(Z.t/T_.up);if(Z.a>.42&&!Z.led&&hypot(p.x-X(-241),p.z)<290){Z.led=1;stamp('razvod')}if(Z.t>=T_.up)set('open')}
  else if(Z.st==='open'){Z.a=RZ.max+sin(G.t*.7)*.0012;if(Z.t>14&&(Z.sz===null||Z.sz>82)){set('down');ui.toast('04:50','Сводят. Ночь прошла быстрее, чем хотелось');cry('rz_d3')}}
  else if(Z.st==='down'){Z.a=RZ.max*(1-EZ(Z.t/T_.down));if(Z.t>=T_.down){Z.a=0;box(0);set('lift');snd.noise(.7,{f:120,f2:50,q:1,v:.5*near(),a:.004});snd.tone(58,.9,{f2:34,v:.3*near()});if(Z.crowd.some(n=>hypot(n.x-p.x,n.z-p.z)<40))snd.clap()}}
  else if(Z.st==='lift'){Z.arm=1-ss(1.5,4.5,Z.t);if(Z.t>4.5){Z.red=0;lock(0);leave();cry('rz_d4');Z.s1=0;Z.w=0;Z.next=420;set('idle')}}
  else if(Z.st==='abort'){Z.a=max(0,Z.a0-Z.t*.4);Z.sz=null;if(Z.a===0){box(0);Z.arm=max(0,Z.arm-dt);if(Z.arm===0){Z.red=0;Z.s1=0;lock(0);leave();Z.w=0;Z.next=240;set('idle')}}}
  // звук: привод, звонок, гудок
  Z.h=(Z.h??0)-dt;const k=near(60);if(Z.h<0){Z.h=.34;const mv=Z.st==='up'&&Z.t<T_.up||Z.st==='down'||Z.st==='abort'&&Z.a>0;if(mv){snd.noise(.6,{f:95,q:1.4,v:.13*k,a:.12});snd.tone(74+Z.a*9,.5,{v:.05*k,a:.12,type:'triangle'});if(random()<.05)snd.tone(230+random()*160,.7,{f2:150,v:.03*k,a:.1,type:'sawtooth'})}if(Z.st==='warn'&&Z.t<16||Z.st==='bar')snd.tone(1320,.14,{v:.035*k,type:'triangle'})}
  if(was!==Z.st&&Z.st==='up'){oh(0,2600);oh(1+(random()*3|0),15000)}}
 // сухогруз подгадывает к проёму: пока крыло не встало, ждёт в стороне
 function boat(dt){if(Z.sz===null){if(!Z.go1)return;Z.go1=0;Z.sz=-520;Z.sv=4.2}const hold=Z.st!=='open'&&Z.sz>-125&&Z.sz<60;Z.sv+=cl((hold?0:4.2)-Z.sv,-.4*dt,.4*dt);Z.sz+=Z.sv*dt;if(Z.sz>560)Z.sz=null;else if(Z.sz>-190&&Z.hn!==Z.n){Z.hn=Z.n;for(const[f,v]of[[98,.1],[123.5,.07],[147,.05]])snd.tone(f,2.6,{v:v*near(200),a:.18,type:'sawtooth'})}}
 // ── люди: дежурные, зрители ──
 const put_=s=>{const a=(random()-.5)*.9,b=(random()-.5)*.9;return PUT[s].map(([x,z])=>[X(x)+a,z+b])};
 const pose=(n,x,z,yaw)=>{n.rz={to:[X(x),z],yaw,v:1.2+random()*.3,dl:0}};
 function duty(){for(const[i,h,b,x,z]of[[0,'m03','m05',-265.4,-9.15],[1,'m17','m03',-214.9,9.15]]){let n=Z.duty[i];if(n&&G.npc.includes(n))continue;n=Z.duty[i]=add({x:X(x),z,y:.16,yaw:i?PI/2:-2.4,k:'stand',zone:'br',h,b,o:{top:0xc9e01e,ta:1,bot:0x23272f,raw:0,stub:.6},role:'bar',hold:'rz_zh',rzd:1,hl:1e9,gv:1e9,sc:1});n.rz=null}
  // кто стоял на крыле до нас — перешёл на бык
  for(const n of G.npc)if(n.zone==='br'&&!n.walk&&!n.rzd&&!n.rz&&!n.trm&&inside(n.x)&&!n.name)n.x=X(n.z<0?-196:-281)+(n.x%1.3)}
 function gather(){leave(1);for(const[x,z]of ROW){const s=z<0?-1:1,n=add({x:X(-344-random()*3),z:s*(35.2+random()*1.9),y:.16,yaw:PI/2,k:'walk',zone:'br',c:randomPerson(random,true),role:'rail'});pose(n,x,z,atan2(-243-x,-z));n.rz.via=[...put_(s),n.rz.to];n.rz.to=n.rz.via.shift();n.rz.v+=.35;n.rz.dl=random()*7;n.rz.two=random()<.45;Z.crowd.push(n)}
  let a=0,b=0;const W=G.npc.filter(n=>n.zone==='br'&&n.walk&&!n.rz&&!n.path).sort((p,q)=>abs(p.x-X(-243))-abs(q.x-X(-243)));for(const n of W){const nr=n.x>X(-243);if(nr?a>5:b>3)continue;const i=nr?a++:b++;n.rzw=n.walk;n.walk=0;const x=nr?-211.2+i%3*.95:RZ.s-2.7-i%3*.95,z=(nr===G.p.x>X(-243)?G.p.z<0?1:-1:n.z<0?-1:1)*(10.95-(i/3|0)*.8);pose(n,x,z,nr?-PI/2:PI/2);n.rz.v=2.1;Z.crowd.push(n)}}
 function leave(now){for(const n of Z.crowd){if(n.rzw){n.walk=n.rzw;n.rzw=0;n.rz=null;n.k='walk';continue}if(now){const i=G.npc.indexOf(n);if(i>=0)G.npc.splice(i,1)}else{const s=n.z<0?-1:1,via=[...put_(s).reverse(),[X(-345),s*(35.2+random()*1.9)]];n.rz={to:via.shift(),via,yaw:n.yaw0,v:1.15,dl:random()*14,out:1}}}if(now)Z.crowd=[];else Z.crowd=Z.crowd.filter(n=>n.rz)}
 function folk(dt){const p=G.p,act=Z.st!=='idle';const D=Z.duty,w=act&&Z.st!=='lift';pin.z0=act?'':'br';[w?[-272.6,-10.6,-1.75]:[-265.4,-9.15,-2.4],w?[-212.8,10.6,1.4]:[-214.9,9.15,1.6]].forEach(([x,z,y],i)=>{const n=D[i];if(n&&(!n.rz||n.rz.key!==w)){pose(n,x,z,y);n.rz.key=w;n.rz.v=1.5}});
  for(const n of[...D,...Z.crowd]){const q=n.rz;if(!q)continue;if(q.dl>0){q.dl-=dt;if(!q.out){n.k='stand';continue}}const talk=G.tk?.n===n&&G.tk.st<2,dx=q.to[0]-n.x,dz=q.to[1]-n.z,d=hypot(dx,dz);if(q.via?.length&&d<.6){q.to=q.via.shift();continue}if(d>.08&&!talk&&!(q.dl>0)){const v=min(q.v*dt,d);n.x+=dx/d*v;n.z+=dz/d*v;n.k='walk';n.yaw0=atan2(dx,dz);n.y=floor_(n.x,n.z)??n.y;if(n.role==='bar')n.yaw+=ang(n.yaw0-n.yaw)*min(1,dt*7);if(d-v<.08&&q.out){const i=G.npc.indexOf(n);if(i>=0)G.npc.splice(i,1);n.gone=1}}
   else{const fr=n.role==='bar'?(hypot(p.x-n.x,p.z-n.z)<4.2?atan2(p.x-n.x,p.z-n.z):q.yaw):q.yaw;n.yaw0=fr;if(n.role==='bar'){n.yaw+=ang(fr-n.yaw)*min(1,dt*4);n.k='stand'}else n.k=(Z.st==='up'||Z.st==='open'||Z.st==='bar'||Z.st==='down')&&(q.two!==undefined?n.ph%5<3.6:n.ph%5<2.5)?'film':'stand'}}
  if(Z.crowd.some(n=>n.gone))Z.crowd=Z.crowd.filter(n=>!n.gone);
  // пока закрыто, между шлагбаумами никого; перед закрытием прохожие прибавляют шагу
  const shutOn=BOX.includes(shut);for(const n of G.npc){if(n.zone!=='br'||!n.walk)continue;
   // дорожки с площади начинаются на самом крыле, место на них считается от начала: уводим по дорожке, к шлагбауму не подпускаем
   if(n.path){if(act&&inside(n.x,0,5.5)){n.rzv??=abs(n.walk);n.walk=Z.st==='warn'&&inside(n.x)?2.3:n.rzv;while(shutOn&&inside(n.x,0,.6)&&n.s<n.path.L){n.s+=.5;[n.x,n.z]=n.path.at(n.s)}}else if(n.rzv){n.walk=Math.sign(n.walk)*n.rzv;n.rzv=undefined}continue}
   if(shutOn&&inside(n.x,0,-.1))n.x=n.x<X(-243)?shut[0]-1-random()*30:shut[2]+1+random()*30;else if(Z.st==='warn'&&inside(n.x)){n.walk=n.x<X(-250)?-2.3:2.3;n.rzf=1}else if(n.rzf&&Z.st!=='warn'){n.rzf=0;n.walk=Math.sign(n.walk)*(1+random()*.35)}}}
 const ang=a=>((a+PI)%(2*PI)+2*PI)%(2*PI)-PI;
 // ── разговор с дежурным ──
 const menu=(n,id,a)=>{endTalk();const nr=!far(n,4.4),d=tell(n,id);if(nr)n.fc=G.t+9;G.tk={n:nr?n:null,title:'Дежурный',x:G.p.x,z:G.p.z,st:0,till:G.t+d+20,a};ui.replies(a.map(q=>q[0]),'Дежурный')},bye=n=>()=>{n.nod=G.t;endTalk()},re=id=>()=>answer(id,txt(id));
 const wait=(n,t)=>()=>{endTalk();ui.fade(()=>{if(G.mode>1){G.setMode(0);G.mk=1;G.env0=null}G.snap=2;go(t)})};
 function ask(n){n??=Z.duty[G.p.x>X(-243)?1:0];const st=Z.st;if(st==='idle'){if(G.mode===2){menu(n,'rz_d5',[['До апреля подожду',re('rz_d6')],['Жаль',bye(n)]]);return}
   const d=G.mode>2;menu(n,d?'rz_d7':G.mode===1?'rz_d8':'rz_d9',[[d?'Подожду до ночи':'Подожду тут',wait(n,d?'День у парапета. Не заметили, как стемнело, потому что не стемнело':'Почти два часа у парапета. Не замёрзли?')],['А если не успею перейти?',re('rz_d10')],['Спасибо',bye(n)]]);return}
  if(st==='warn'){menu(n,'rz_d11',[['Успею перебежать?',re('rz_d12')],['Стою, смотрю',bye(n)]]);return}
  if(st==='down'||st==='lift'){menu(n,'rz_d3',[['Терплю',bye(n)]]);return}
  const no=G.p.x>X(-243);menu(n,no?'rz_d13':'rz_d14',[['Подождать до сведения',morning],['Погуляю пока тут',re(no?'rz_d15':'rz_d16')],['А быстрее никак?',re('rz_d17')]])}
 // зрители говорят о своём; само крыло поднимается без разговоров
 const used=RZ_TALK.map(()=>random()*.5);
 // своё про мост каждый говорит один раз и своим голосом, дальше — обычный разговор
 function chat(n,auto){if(!n.rz||n.rzd||Z.st==='idle'||n.rz.out)return false;const i=used.map((u,i)=>[u,i]).filter(([,i])=>{const[v,,,w]=RZ_TALK[i];return v[0]===n.g&&(n.vo??v)===v&&!n.rzs?.includes(i)&&(!w||w.includes(Z.st))}).sort((a,b)=>a[0]-b[0])[0]?.[1];if(i===undefined)return false;const q=RZ_TALK[i];n.vo=q[0];(n.rzs??=[]).push(i);used[i]+=1;endTalk();const d=speak(n,'rz'+i,q[1]);G.tk={n,st:0,till:G.t+d+(auto?9:22),a:q[2].map((r,j)=>[r[0],re('rz'+i+'bc'[j])])};ui.replies(G.tk.a.map(r=>r[0]));return true}
 // ── рисование ──
 const amb={},A=(k,x,y,z)=>amb[k]??=gR().ambient([X(x),y,z],'br',{});let buf=null,LL=null,WL=null,lbx=null,lb0=null;const LN=[];
 const box=o=>{if(lbx)lbx.b=o?[X(RZ.e)-3,-13,-12.5,X(RZ.t)+2,46,12.5]:lb0};
 function install(R){R.rz=1;const gl=R.gl,dw=R.drawWorld,sp=R.spr,hx=X(RZ.hx),hy=RZ.hy;buf=R.sprites(null,300);
  R.drawWorld=function(name,vp,ch,s,refl,L,glass){if(!(Z.a>0)||s.zone!=='br')return dw.call(this,name,vp,ch,s,refl,L,glass);const a=[],b=[];for(const k of ch)if(k.name==='развод')b.push(k);else if(k.name!=='развод провод')a.push(k);dw.call(this,name,vp,a,s,refl,L,glass);if(b.length){const hg=a=>{for(const n of this.lite?[glass?'sg':name,'lf']:[name])gl.uniform4f(this.use(n).uHg,hx,hy,a,0)};hg(Z.a);dw.call(this,name,vp,b,s,refl,L,glass);hg(0)}};
  for(const s of[-1,1])for(let i=0;i<30;i++){const x=-262+i*1.46;LN.push([X(x),lineY(x)-.12,s*10.34])}
  R.spr=function(b,mode,n,vp,v,col){sp.call(this,b,mode,n,vp,v,col);if(b===this.glow&&mode===0&&buf.n&&G.zone==='br')sp.call(this,buf,0,buf.n,vp,v,col)}
  const w=R.WS.m;lbx=w.W.chunks.find(k=>k.name==='развод');lb0=lbx?.b;LL=w.lights.filter(l=>l.on==='leaf').map(l=>({l,p:[...l.p],k:max(...l.c)}));
  // мигалки светят и на мокрый асфальт
  WL=[RZ.s,RZ.n].flatMap(x=>[-1,1].map(s=>({p:[X(x),3,s*9.05],c:[0,0,0],r:.1,zone:'br',g:0,s:0,on:'flash'})));w.lights.push(...WL)}
 function draw(ppl){const R=gR(),p=G.p,t=G.t,put=(k,m,am,o)=>G.props.push({k,m,amb:am,zone:'br',...o}),gs=[],c=cos(Z.a),s=sin(Z.a),hx=X(RZ.hx),hy=RZ.hy;
  for(const q of LL){const rx=q.p[0]-hx,ry=q.p[1]-hy;q.l.p[0]=hx+rx*c-ry*s;q.l.p[1]=hy+rx*s+ry*c;const z=min(3.4,.5+sqrt(q.k)*.33)*(q.k<9?.62:1),e=min(3,.6+q.k*.06)/q.k;gs.push(q.l.p[0],q.l.p[1],q.l.p[2],z,q.l.c[0]*e,q.l.c[1]*e,q.l.c[2]*e,1)}
  if(LL.length&&hypot(p.x-X(-241),p.z)<700)for(const[x,y,z]of LN){const rx=x-hx,ry=y-hy;gs.push(hx+rx*c-ry*s,hy+rx*s+ry*c,z,1.35,.42,.47,.52,1)}
  if(Z.a>.004){const g=Z.st==='open',rx=X(RZ.t)-.4-hx,ry=1.5-hy,x=hx+rx*c-ry*s,y=hy+rx*s+ry*c;for(const z of[-11.4,11.4]){put(g?'rz_ng':'rz_nr',m4(x,y,z,0),A('tip',-222,3,z));gs.push(x,y,z,1.9,g?.2:2.8,g?2.8:.3,g?1.1:.2,1)}}
  const S=Z.st,m=S==='warn'?76+Z.t/T_.warn*4:S==='bar'?80:S==='up'?80+Z.t/T_.up*5:S==='down'?290+Z.t/T_.down*5:S==='lift'?295:80;Z.clk=String(floor(m/60)).padStart(2,'0')+':'+String(floor(m)%60).padStart(2,'0');
  const show=S!=='idle',fl=show&&!(Z.st==='lift'&&Z.t>4);let wi=0;
  for(const[x,d]of[[RZ.s,-1],[RZ.n,1]])for(const z of[-1,1]){const w=WL[wi++];w.c[0]=w.c[1]=0;if(abs(X(x)-p.x)>330)continue;const am=A(x+'_'+z,x-d*-1.5,1.4,z*9.6);put('rz_post',m4(X(x),.16,z*9.05,PI/2),am);
   for(const q of[-1,1]){const e=fl?ss(-.1,.35,sin(t*6.6+(q>0?PI:0)+(z>0?0:.4))):0;if(e>.02){put('rz_am',m4(X(x),3.05,z*9.05+q*.32,0),am,{em:e});gs.push(X(x),3.06,z*9.05+q*.32,2.1,2.5*e,1.2*e,.13*e,1);w.c[0]+=16*e;w.c[1]+=7*e}else put('rz_am',m4(X(x),3.05,z*9.05+q*.32,0),am,{em:.03})}
   const e=(1-Z.arm)*1.47,ce=cos(e),se=sin(e);for(const[k,g,z0]of[['rz_arm',-z,z*8.82],['rz_arm2',z,z*9.28]]){put(k,new Float32Array([0,se,g*ce,0,0,ce,-g*se,0,-g,0,0,0,X(x)+d*.24,1.16,z0,1]),am,{em:show?.55+.45*sin(t*5):.04});if(show)for(const r of k==='rz_arm'?[2.6,5.2,7.8]:[1.9])gs.push(X(x)+d*.24,1.16+r*se+.12*ce,z0+g*(r*ce-.12*se),.9,1.5,.16,.08,1)}
   // табло: в покое — расписание, потом часы
   const sx=x+d*1.9,sz=z*9.04,yw=d*PI/2,at=(k,u,v,em=1)=>put(k,m4(X(sx)+d*.125,v,sz-d*u,yw),am,{em,nr:1});if(d*(p.x-X(sx))<-2)put('rz_sign',m4(X(sx),.16,sz,yw),am);else if(abs(p.x-X(sx))<140){put('rz_sign',m4(X(sx),.16,sz,yw),am);if(S==='idle'){at('rz_tro',0,4.13);at('rz_sch',0,3.6)}else if(S==='open'||S==='up'&&Z.t>T_.up*.7){at('rz_op',0,4.13);at('rz_till',0,3.6)}else{at(S==='down'||S==='lift'?'rz_cl':'rz_raz',0,4.13,S==='warn'||S==='bar'?(t*1.6%1<.62?1:0):1);const q=Z.clk;[...q].forEach((g,i)=>at('rz_'+(g===':'?'c':g),(i-2)*.33,3.58,g===':'&&t%1>.5?.1:1))}}else put('rz_sign',m4(X(sx),.16,sz,yw),am)}
  // сухогруз
  if(Z.sz!==null){const z=Z.sz,x=shX(z),yw=atan2((shX(z+6)-shX(z-6))/12,1),cy=cos(yw),sy=sin(yw),y=WY+sin(t*.55)*.05;put('rz_ship',m4(X(x),y,z,yw,sin(t*.4)*.0012,sin(t*.6)*.004),A('ship',-300,1.3,34));for(const[a,b,e,r,g,bl,k]of SHL)gs.push(X(x)+a*cy+e*sy,y+b,z-a*sy+e*cy,k,r,g,bl,1);if(z<560&&abs(hypot(X(x)-p.x,z-p.z))<120&&(Z.hm=(Z.hm??0)-G.dt)<0){Z.hm=.4;const v=.10/(1+(max(0,hypot(X(x)-p.x,max(0,abs(z-p.z)-50))-20)/40)**2);snd.noise(.7,{f:62,q:1.6,v:v*1.6,a:.2});snd.tone(47,.6,{v,a:.15,type:'triangle'})}}
  // телефоны зрителей, полосы на жилетах
  for(const n of ppl){if(!n.amb||!R.has(n))continue;if(n.rzd){const f=n.bones,o=2*12,sc=n.sc??1,cY=cos(n.yaw),sY=sin(n.yaw);for(const[y,a,b,h,dz]of[[128,20.6,14.2,4.4,1.5],[112,18.6,13.4,4.4,2]]){const q=(v,w)=>[0,1,2].map(i=>f[o+i*4]*v[0]+f[o+i*4+1]*v[1]+f[o+i*4+2]*v[2]+(w?f[o+i*4+3]:0)),P=toWorld(n,q([0,y,dz],1)),V=v=>{const u=q(v,0);return[(u[0]*cY+u[2]*sY)*.01*sc,u[1]*.01*sc,(-u[0]*sY+u[2]*cY)*.01*sc]},ax=V([a,0,0]),ay=V([0,h,0]),az=V([0,0,b]);put('rz_band',new Float32Array([...ax,0,...ay,0,...az,0,...P,1]),n.amb)}}
   if(n.k==='film'&&hypot(n.x-p.x,n.z-p.z)<60){const two=n.ph>10,a=handPt(n.bones,n.g,1,2.4,9),c=two?handPt(n.bones,n.g,0,2.4,9):a,P=toWorld(n,[(a[0]+c[0])/2,(a[1]+c[1])/2+(two?1.5:4),(a[2]+c[2])/2+1]);put(two?'rz_tell':'rz_telp',m4(...P,n.yaw+PI,.06,0,1.06),n.amb,{em:1.15,nr:1})}}
  R.fill(buf,gs.slice(0,2400))}
 const floor_=(x,z)=>{if(x<2500)return;if(x<BX-292)return polS(x-BX,z);if(x-BX>345)return;const a=abs(z),d=abs(x-BX);if(d>289&&a>11.75)return .16;if(a<.7)return .22;if(d>296)return a<8.6?0:.16;return a<8.3?0:a<8.76?.66:.16};
 return Object.assign(Z,{go,ask,chat,reset,morning,floor:floor_,
  // красный свет перед шлагбаумом: кто не доехал — тормозит, кто на крыле — уезжает
  hold(q,dir,tg){if(!Z.red)return tg;const a=dir>0?X(RZ.s)-2.2-q.x-q.L:q.x-q.L-X(RZ.n)-2.2;return a>-1.2?min(tg,sqrt(max(0,a-.05)*3.4)):tg},
  targets(o){if(!on()||G.ride)return o;const p=G.p,add_=(x,z,r,t,f,pr)=>{const d=hypot(x-p.x,z-p.z);if(d>r)return;const a=abs(ang(atan2(x-p.x,-(z-p.z))-p.yaw));if(a>1.25&&d>.7)return;o.push({s:d+a*.8-pr,t,f,x,z})};const no=p.x>X(-243);
   for(const n of Z.duty)if(n&&!(G.tk&&(G.tk.n===n||G.tk.st<2)))add_(n.x,n.z,3.4,Z.st==='idle'?'Когда разводят?':Z.st==='up'||Z.st==='open'?(no?'Мне на тот берег':'Мне на Петроградскую'):'Спросить дежурного',()=>ask(n),1.6);
   if((Z.st==='up'||Z.st==='open')&&!G.tk){const d=no?p.x-shut[2]:shut[0]-p.x;if(d<3.2&&d>-.3&&abs(p.z)<12)add_(no?shut[2]-1:shut[0]+1,p.z,4.4,no?'Мне на тот берег':'Мне на Петроградскую',()=>ask(),1.2)}return o.sort((a,b)=>a.s-b.s)},
  frame(dt,ppl){const R=gR();if(!R?.WS?.m||!R.pr)return;if(!R.rz)install(R);if(!on()){if(Z.st!=='idle'||Z.crowd.length)reset();return}duty();step(dt);boat(dt);if(G.tk?.rz){G.tk.x=G.p.x;G.tk.z=G.p.z}folk(dt);draw(ppl)}})}
