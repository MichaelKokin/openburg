// ─── Сквер у Исаакия: вход, люди на траве, плед, небо над куполом, машины вокруг ───
// Земля и дома — в isaac_sq.js, собор — в isaac.js. Сюда game.js обращается несколькими строками-зацепками.
import {M,rng} from './mesh.js';import {CX} from './center_def.js';import {ISA,ic,ci,SEC,RND,LION,inRing} from './isaac_def.js';import {E} from './isaac_data.js';
const {PI,sin,cos,abs,min,max,hypot,atan2,random,floor}=Math,ang=a=>((a+PI)%(2*PI)+2*PI)%(2*PI)-PI;
let K=null,go=0,gt=null,evg=null,A={},cars=[],flowers=null,plaid=null,look=0,lieK=0,cloud=0,said={};
const WIN_=[[299.2,398.6],[312.9,396.6]];// вино и кофе у соседей
export const DOME=(x,z)=>atan2(ISA.c[0]-x,ISA.c[1]-z);
export function init(k){K=k;const m0=k.snd.mix.bind(k.snd);k.snd.mix=s=>{const p=k.G.p;if(gt?.zone==='cen'&&k.G.zone==='cen'&&!s.gtr){const d=hypot(gt.x-p.x,gt.z-p.z);if(d<34)s.gtr=[.5/(1+(d/3.5)**1.6),sin(atan2(gt.x-p.x,-(gt.z-p.z))-p.yaw)*.8]}m0(s)}}
// ── вход: сразу на второй газон, лицом к куполу ──
export const to=id=>{go=id==='isa'?1:0};
export function land(){if(!go)return;go=0;const p=K.G.p;Object.assign(p,{x:CX+302.6,z:392.4,yaw:-.555,pit:.2,vx:0,vz:0});p.y=K.floorY(p.x,p.z,0);K.unstick(p);K.G.snap=3;K.G.ey=undefined;setTimeout(()=>K.ui.toast('Сквер у Исаакия','Садитесь прямо на траву. Купол никуда не денется',true),650)}
// ── люди ──
export function people(){const R=rng(1858),P=()=>K.randomPerson(R,true),S=(x,z,yaw,k,o={})=>{const n=K.add({x:CX+x,z,yaw,k,zone:'cen',c:P(),role:'rail',isa:'isa',y:0,...o});if(o.y===undefined)n.y=K.floorY(n.x,n.z,0);n.y0=n.y;return n},L=(x,z,yaw,k,o={})=>S(x,z,yaw,k,{h2:.11,y:.05,isa:'grass',role:'grass',...o});
 // на втором газоне сидят, лежат и ничего не делают
 const[a,b]=WIN_,f=(p,x,z)=>atan2(p[0]-x,p[1]-z);A.wine=[L(a[0]-.62,a[1]+.1,DOME(...a)+.35,'lawndrink',{hold:'wine'}),L(a[0]+.45,a[1]-.42,DOME(...a)-.3,'lawn')];
 A.cof=[L(b[0]-.8,b[1]+.3,f(b,b[0]-.8,b[1]+.3)+.4,'lawndrink',{hold:'coffee'}),L(b[0]+.75,b[1]+.45,f(b,b[0]+.75,b[1]+.45)-.3,'lawn',{hold:'coffee'}),L(b[0]+.1,b[1]-.95,f(b,b[0]+.1,b[1]-.95),'lawn')];
 L(305.6,404.3,DOME(305.6,404.3)+.1,'lie');L(306.9,404.9,DOME(306.9,404.9)+.25,'lawnread',{hold:'book3'});L(311.8,410.6,DOME(311.8,410.6)-.2,'lie');L(294.6,397.6,DOME(294.6,397.6),'lawnread',{hold:'book6'});
 gt=S(303.6,410.9,-2.5,'guitar',{hold:'guitar',role:'gtr',isa:'grass'});L(301.2,408.6,f([303.6,410.9],301.2,408.6),'lawn');L(302.6,407.7,f([303.6,410.9],302.6,407.7),'lawndrink',{hold:'cupt'});S(306.2,408.8,f([303.6,410.9],306.2,408.8),'sway');
 S(314.7,404.6,-1.2,'talk',{isa:'grass'});S(313.6,405.0,1.9,'talk',{isa:'grass'});
 // туристы у южного портика и экскурсия
 const T=(u,v,k,o={},d=0)=>{const c=ic(u,v);return S(c[0],c[1],DOME(...c)+d,k,o)};T(-13,54,'phone',{hold:'phone'});T(-11.4,54.6,'stand');T(3.5,56,'phone',{hold:'phone'},.3);T(19,55,'talk',{},1.2);T(20.2,55.4,'talk',{},-1.6);T(31,54,'stand');
 const g=ic(9,53);A.guide=S(g[0],g[1],DOME(...g)+PI+.2,'recite',{role:'guide',hold:null});for(const[u,v]of[[6.4,56.4],[8.2,57.2],[9.9,56.9],[11.6,56.2],[7.3,58.4]]){const c=ic(u,v);S(c[0],c[1],f(g,...c),R()<.3?'phone':'stand',{hold:null})}
 const q=ic(-5,35),r=ic(12.2,29.4);S(q[0],q[1],DOME(...q),'stand',{y:2.4});S(r[0],r[1],DOME(...r)+.5,'phone',{y:2.4,hold:'phone'});
 S(303.6,344.4,DOME(303.6,344.4),'phone',{hold:'phone'});S(268,392.4,DOME(268,392.4),'phone',{hold:'phone'});
 // бледный Евгений верхом на мраморном льве — у дома со львами, как у Пушкина
 {const[x,z,w]=LION;evg=K.add({x:CX+x,z,yaw:w,k:'astride',h2:.5,y:2.06,zone:'cen',h:'m03',b:'m07',o:{top:0x1d2126,hair:0x2b2018},role:'evg',isa:'lion'});evg.y0=evg.y}
 // прогулочные маршруты
 const ring=Array.from({length:41},(_,i)=>[RND[0]+cos(i/40*2*PI)*22.1,RND[1]+sin(i/40*2*PI)*22.1]),isl=Array.from({length:49},(_,i)=>{const a=i/48*2*PI,c=cos(a),s=sin(a),k=1/Math.pow(abs(c)**4+abs(s)**4,.25);return ic(c*k*59,s*k*53)}),out=offset(E.park,2.6);
 for(const[p,n]of[[ring,5],[isl,6],[out,7],[[[303.2,346],[303,330],[297,318],[280,308],[262,303]],2],[[[211,327],[235,356],[250,366],[263,362]],2],[[[246,154],[232,189],[225,196]],1],[[[354,284],[333,304],[331,348],[311,362]],3],[[[328,409],[354,409],[353.6,372],[354,300]],3]]){const w=K.loc(p);for(let i=0;i<n;i++){const s=w.L*((i+R()*.8)/n),q=w.at(s);K.add({x:q[0],z:q[1],yaw:0,k:'walk',walk:(R()<.5?1:-1)*(.8+R()*.5),path:w,s,of:(R()-.5)*1.5,zone:'cen',c:P(),role:'walk',isa:'isa',y:0})}}
 traffic(R)}
// контур, сдвинутый наружу
function offset(P,d){let A=0;const n=P.length;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];A+=a[0]*b[1]-b[0]*a[1]}const s=A>0?1:-1,o=[];for(let i=0;i<n;i++){const a=P[(i+n-1)%n],p=P[i],b=P[(i+1)%n],u=[p[1]-a[1],a[0]-p[0]],v=[b[1]-p[1],p[0]-b[0]],lu=hypot(...u)||1,lv=hypot(...v)||1,x=u[0]/lu+v[0]/lv,z=u[1]/lu+v[1]/lv,l=hypot(x,z)||1;o.push([p[0]+x/l*d*s,p[1]+z/l*d*s])}o.push(o[0]);return o}
// ── машины: три маршрута по настоящим улицам вокруг площади и стоянка ──
function traffic(R){const L=[[[539,128],[345,268],[317,291],[257,327],[219,348],[201,350],[172,367],[-12,475]],[[628,247],[456,374],[386,413],[348,430],[303,454],[275,465],[44,571]],[[344,66],[349,237],[344,272],[342,340],[340,409],[348,430],[382,476],[402,504]]].map(K.loc),C=(l,s,d,o,v,k)=>({L:L[l],r:9,s:L[l].L*s,d,o,v,v0:v,sp:v,k,n:0,amb:null,isa:1});
 cars=[C(0,.2,1,2.4,9,'car2'),C(0,.55,1,5.4,8,'car0'),C(0,.4,-1,-2.4,8.6,'car1'),C(0,.8,-1,-5.4,8,'car2'),C(1,.3,1,2.2,8.4,'car1'),C(1,.7,-1,-2.2,8,'car0'),C(2,.35,1,2.2,7.6,'car0'),C(2,.72,-1,-2.2,7.6,'car2')];K.cars().push(...cars);
 // стоят вдоль сквера, у «Астории» и у восточного фасада
 A.park=[];const put=(x,z,a,k)=>A.park.push({x:CX+x,z,a,k:'car'+(1+(abs(z*7|0)+(k==='car2'?1:0))%4)+'p',amb:null});for(const[z,k]of[[304,'car2'],[310.5,'car1'],[323,'car2'],[348,'car1'],[354.5,'car2'],[392,'car1']])put(349.3,z,PI/2+.01,k);for(const[z,k]of[[312,'car1'],[318.4,'car2'],[331,'car1'],[366,'car2'],[379,'car1'],[398,'car2']])put(337.2,z,-PI/2,k);for(const[v,k]of[[-30,'car1'],[-24,'car2'],[-3,'car1'],[3,'car2'],[9,'car1'],[21,'car2']]){const c=ic(67.5,v);put(c[0],c[1],ISA.a+PI/2,k)}}
// ── каждый кадр ──
export function frame(dt){const G=K.G,R=K.R();if(G.zone!=='cen')return;const p=G.p,X=p.x-CX,near=hypot(X-290,p.z-330);const on=near<330,warm=G.mode!==1&&G.mode!==2;if(A.warm!==warm){A.warm=warm;for(const n of G.npc)if(n.isa==='grass')n.zone=warm?'cen':'—'}for(const q of cars)q.r=on?0:9;if(!on)return;
 // уступают друг другу на перекрёстках и пешеходам на переходах
 for(let i=0;i<cars.length;i++){const q=cars[i],a=q.L.at(q.s),x=a[0]-a[3]*q.o,z=a[1]+a[2]*q.o,dx=a[2]*q.d,dz=a[3]*q.d;q.X=x;q.Z=z;let go=1;for(let j=0;j<i&&go;j++){const o=cars[j];if(o.L===q.L||o.X===undefined)continue;const u=(o.X-x)*dx+(o.Z-z)*dz,v=(o.X-x)*-dz+(o.Z-z)*dx;if(u>1&&u<12&&abs(v)<3.4)go=0}if(go&&near<220)for(const n of G.npc)if(n.path&&n.isa){const u=(n.x-x)*dx+(n.z-z)*dz;if(u>1.5&&u<9&&abs((n.x-x)*-dz+(n.z-z)*dx)<2.2){go=0;break}}q.w=go?0:(q.w??0)+dt;q.v=go||q.w>9?q.v0:0;if(q.w>12)q.w=0}
 const put=(k,x,y,z,yaw,o,ay=1.2)=>{o.amb??=R.ambient([x,y+ay,z],'cen',{});G.props.push({k,m:K.m4(x,y,z,yaw),amb:o.amb,zone:'cen'})};
 // подложка: в мостовой у дома со львами и на стыках есть щели, под ними была видна вода. Не часть земли, свет не сбивает
 put('podl',CX+285,-.22,115,0,A.pod??={},1.4);
 for(const q of A.park)if(hypot(q.x-p.x,q.z-p.z)<190)put(q.k,q.x,-.13,q.z,q.a,q);
 if(near<150){// розы цветут, пока тепло
  if(warm)put('isarose',CX+RND[0],0,RND[1],0,A.ro??={});
  if(warm){put('plaid',CX+WIN_[0][0]-.1,.062,WIN_[0][1]-.2,DOME(...WIN_[0])+.1,A.p1??={},1);put('wine',CX+WIN_[0][0]+.28,.13,WIN_[0][1]+.42,0,A.g1??={},1);put('bottle',CX+WIN_[0][0]-.02,.165,WIN_[0][1]+.66,0,A.g2??={},1);
  put('plaid2',CX+WIN_[1][0]+.02,.062,WIN_[1][1]-.1,DOME(...WIN_[1])-.4,A.p2??={},1);put('case',CX+302.9,.055,411.9,.5,A.g3??={},.8)}
  if(plaid)put('plaid',plaid.x,.066,plaid.z,plaid.a,plaid,1)}
 // лёжа: взгляд опускается к земле, мысли поднимаются
 const s=G.sit;if(!s?.grass)lieK=max(0,lieK-dt*3);else{lieK+=((s.lie?1:0)-lieK)*min(1,dt*2.4);if(s.lie){cloud+=dt;const j=floor(cloud/9);if(cloud>3&&j<SKY.length&&!said[j]){said[j]=1;K.ui.toast(...SKY[j])}}}}
const SKY=[['Небо','Одна штука. Петербургское, немного б/у'],['Облако','Похоже на бегемота. Теперь на бегемота в отпуске'],['Чайка','Прошла над куполом. Билет не показала'],['Ангел на крыше','Тоже смотрит вверх. Работа у него такая'],['Прошло пять минут','Или лето. Отсюда не разобрать'],['Ничего не происходит','Поздравляем, вы отдыхаете']];
// камера: лёжа опускаем голову и заваливаем горизонт совсем чуть-чуть
export function camera(c){const s=K?.G.sit;if(!s?.grass&&lieK<=0)return c;const k=lieK*lieK*(3-2*lieK);c.p[1]-=.62*k;c.roll+=sin(K.G.t*.31)*.02*k;return c}
// ── что можно сделать ──
const sit=(x,z,o={})=>{const G=K.G,p=G.p;G.sit={x,z,y:.05,low:1,ox:p.x,oz:p.z,grass:1,...o};lieK=0;p.vx=p.vz=0};
export function targets(o){const G=K.G,p=G.p;if(G.zone!=='cen'||p.x>CX+800||p.x<CX+40)return o;const x=p.x-CX,z=p.z,s=G.sit,face=(n,r=7)=>{const d=hypot(n.x-p.x,n.z-p.z);return d<r&&abs(ang(atan2(n.x-(s?.x??p.x),-(n.z-(s?.z??p.z)))-p.yaw))<.38&&p.pit>-.62&&p.pit<.34};
 if(s?.grass){if(s.lie)return[{t:'Сесть обратно',f:()=>{s.lie=0;p.pit=.3}}];if(G.tk&&G.tk.st<2)return[{t:'Встать',f:()=>o[0].f()}];
  if(p.pit<-.45&&!plaid)return[{t:'Расстелить плед',f:()=>{plaid={x:s.x-sin(p.yaw)*.05,z:s.z-cos(p.yaw)*.05,a:PI-p.yaw,amb:null};K.snd.noise(.5,{f:500,q:.6,v:.09,a:.12});K.ui.toast('Плед','Клетчатый. Его на всякий случай носят с собой с мая')}}];
  const w=near(A.wine,face),c=near(A.cof,face);if(w)return[{t:'Попросить вина у соседей',f:()=>pour(w,{k:'wine',n:'Красное из соседнего пледа',a:.2},'m0f0')}];if(c)return[{t:'Попросить кофе у соседей',f:()=>pour(c,{k:'coffee',n:'Кофе из чужого термоса',a:-.12},'m1f2')}];
  const g=G.npc.find(n=>n.isa==='grass'&&n.role!=='gtr'&&n.k!=='lie'&&face(n,3.6));if(g)return[{t:'Поговорить',f:()=>K.chat(g)}];return[{t:'Лечь и смотреть на небо',f:()=>{s.lie=1;cloud=0;said={};p.pit=.98;p.yaw+=ang(PI-DOME(s.x-CX,s.z)-p.yaw)}},...o]}
 if(s)return o;const add=(d,pr,t,f)=>o.push({s:d-pr,t,f,x:p.x,z:p.z});
 if(inRing(SEC,x,z)&&!o.some(q=>q.s<.4))add(1.2,0,plaid&&hypot(plaid.x-p.x,plaid.z-p.z)<1.6?'Сесть на свой плед':'Сесть на траву',()=>{const own=plaid&&hypot(plaid.x-p.x,plaid.z-p.z)<1.6;sit(own?plaid.x:p.x,own?plaid.z:p.z);p.pit=max(p.pit,.22);K.stamp('isak');if(G.mode===2){K.ui.toast('В сугробе','Минус восемь, зато лучшие места свободны');return}if(!said.how){said.how=1;setTimeout(()=>K.ui.toast('На траве','Смотрите вокруг: у соседей вино и кофе, под вами место для пледа'),2600)}});
 const[u,v]=ci(x,z);
 if(v>21&&v<27&&abs(u)<4.4)add(.2,1,'Войти в собор',()=>{K.snd.noise(.3,{f:160,q:2,v:.16});K.snd.noise(.25,{f:140,q:2,v:.12,dl:.4});K.ui.toast('Закрыто','Внутри мы ещё не были с рулеткой, а выдумывать Исаакий стыдно. Купол снаружи бесплатно')});
 if(evg){const d=hypot(evg.x-p.x,evg.z-p.z);if(d<3.4&&p.y<1){const i=o.findIndex(q=>q.x===evg.x&&q.z===evg.z);if(i>=0)o.splice(i,1);add(d,1.2,'Окликнуть бледного человека на льве',()=>{K.chat(evg);K.stamp('lion')})}}
 return o.sort((a,b)=>a.s-b.s)}
const near=(L,f)=>L?.find(n=>n.zone==='cen'&&f(n))??null;
// что говорят вслух: id → голос и слова. Наливают голосом по соседу: T — пара голосов, мужской и женский
export const SAY={is_0:['m0','Держите. Штопора не было, открывали ключом от парадной.'],is_1:['f0','Пейте смело. Этот плед уже всё видел.'],is_2:['m0','Стакан вернёте в следующем году, мы тут же будем.'],is_3:['f0','Держите. Тост простой: чтобы завтра не на работу.'],is_4:['m1','Осторожно, горячий. Единственное горячее в этом городе.'],is_5:['f2','Берите. Он с кардамоном, а мы с дипломом.']};
function pour(n,it,T){const v=K.fem(n)?T.slice(2):T.slice(0,2),L=Object.keys(SAY).filter(i=>SAY[i][0]===v),i=L[random()*L.length|0];K.speak(n,i,SAY[i][1]);K.snd.pour();setTimeout(()=>{K.give(it);K.snd.clink()},1500)}
// ── предметы: розы одним кольцом, пледы ──
export function props(m){const P=(n,f)=>{m.begin(n,'prop');f();m.end()},R=rng(77);
 P('podl',()=>{m.set(M.ASPHALT,[.58,.573,.565]);m.quad([-135,0,355],[250,0,0],[0,0,-384],4)});
 // бутоны сидят на концах веток: ряд случайных чисел тот же, что у кустов в isaac_sq.js
 P('isarose',()=>{const Q=rng(1902),rose=(x,y,z,s,a,c)=>{const k=m.n,n=6,V=(px,py,pz,nx,ny,nz,f)=>{m.c=[c[0]*f,c[1]*f,c[2]*f];m.v(x+px*s,y+py*s,z+pz*s,nx,ny,nz,px,pz)};V(0,-.62,0,0,-1,0,.35);for(let j=0;j<n;j++){const b=j/n*2*PI+a,r=j&1?1.06:.88;V(cos(b)*r,j&1?.02:.16,sin(b)*r,cos(b)*.85,.45,sin(b)*.85,1)}for(let j=0;j<n;j++){const b=(j+.5)/n*2*PI+a,r=.56;V(cos(b)*r,.52,sin(b)*r,cos(b)*.4,.9,sin(b)*.4,.8)}V(0,.30,0,0,1,0,.42);for(let j=0;j<n;j++){const p=k+1+j,q=k+1+(j+1)%n,u=p+n,v=k+1+n+(j+1)%n;m.tri(k,p,q);m.tri(p,u,q);m.tri(q,u,v);m.tri(u,k+1+2*n,v)}};
  m.set(M.SMOOTH,[1,1,1]);for(let i=0;i<190;i++){const a=(i+Q()*.6)/190*2*PI,r=17.62+(i&1?.30:-.28)+(Q()-.5)*.16,x=cos(a)*r,z=sin(a)*r,h=.46+Q()*.26;for(let k=0;k<9;k++){const b=Q()*6.28,t=.25+Q()*.85,S=h*(.52+Q()*.40),v=[cos(b)*t,.75+Q()*.5,sin(b)*t],l=hypot(...v),w=(Q()-.5)*.5,g=Q(),u=k>3?h*(.25+Q()*.3):.02;Q();Q();Q();if(R()>.46)continue;const e=.70+R()*.20,f=(R()-.5)*.55*S;rose(x+cos(b)*u*.6+v[0]/l*S*e-sin(b)*f,u+v[1]/l*S*e+w*f,z+sin(b)*u*.6+v[2]/l*S*e+cos(b)*f,.026+R()*.020,R()*6,R()<.86?[.60+R()*.16,.012,.035]:[.40,.01,.03])}}});
 const pl=(n,A,B,C)=>P(n,()=>{const W=1.7,D=1.45,q=8;for(let i=0;i<q;i++)for(let j=0;j<q;j++){const a=i%2,b=j%2,c=a&&b?A:a||b?B:C;m.set(M.LEATHER,c);const x0=-W/2+i*W/q,z0=-D/2+j*D/q,h=(x,z)=>.012*sin(x*5+1)*cos(z*4)+.004;const s=m.n;for(const[x,z]of[[x0,z0],[x0+W/q,z0],[x0+W/q,z0+D/q],[x0,z0+D/q]])m.v(x,h(x,z),z,0,1,0,x,z);m.tri(s,s+2,s+1);m.tri(s,s+3,s+2)}});pl('plaid',0x7a1c1c,0x3a2a26,0xc9b89a);pl('plaid2',0x24485a,0x51707a,0xd8d2c0)}
