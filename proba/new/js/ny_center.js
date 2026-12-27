// Праздник, центр: Нева, Троицкий, Всадник, Исаакий, Зингер, Фонтанка, салют. Договор — в начале ny.js и в ny_kit.js
// Опоры: карточки мест Google, зимние снимки. Дом Зингера — холодная бахрома по карнизу, клинья света между окнами, сетка на углу;
// Исаакиевская — высокая ель с холодным светом и снежинкой; у Казанского — ель и гирлянды на деревьях.
import {CX,CW,SG,sgW} from './center_def.js';import {BX,WY} from './bridge.js';import {BANK,bank,lineY,PIERS,MALY,KAND} from './razvod_geo.js';import {STEN,LAV,NIZ,KRAJ,sdv} from './plosh.js';import {LX} from './venues.js';import {FX,FW,WEST,EAST,BR,brW,arch} from './fontanka_def.js';
import {E as IS} from './isaac_data.js';import {RND,ci,ic} from './isaac_def.js';import {dr} from './center_def.js';import {hw,ark} from './zinger_niz.js';import {handPt as HP} from './folk.js';
import * as Q from './ny_kit.js';import {Salut,podsvetka,tochki} from './ny_salut.js';
const fw=(s,t)=>{const q=brW(s,t);return[FX+q[0],q[1]]};
const {PI,sin,cos,min,max,abs,hypot,atan2,sqrt,random,round,floor}=Math,TP=PI*2,{M,N:MT,rng,lerp,shum,along,RITM,lampa,oreol,svet,nit}=Q;
const HOL=[0xcfe0ff,0xe9f1ff,0xbcd6ff],TEP=[0xffc27a,0xffb35c],ss=(a,b,x)=>{x=min(1,max(0,(x-a)/(b-a)));return x*x*(3-2*x)},nm3=v=>{const l=hypot(...v)||1;return v.map(x=>x/l)};
// ─── снег поверх того, что уже стоит ───
// полоса снега по верху перил, парапета, карниза: P — [[x,y,z],…] по верху, w — ширина, h — толщина
function polosa(m,P,w,h,{seed=1,step=1.1,c=0xe9eef6,golo=.12}={}){const A=along(P),n=max(1,round(A.L/(Q.mob()?step*2:step))),X=[[-.5,-.12],[-.38,.58],[.04,1],[.40,.55],[.5,-.12]],s0=m.n;m.set(MT.SNOW,c);for(let i=0;i<=n;i++){const s=A.L*i/n,p=A.at(s),a=A.at(max(0,s-.1)),b=A.at(min(A.L,s+.1)),t=nm3([b[0]-a[0],0,b[2]-a[2]]),k=shum(s*.9+seed*5,seed),H=h*(k<golo?.15:.30+.85*k+.45*shum(s*3.1+seed,seed*3+1))*(i&&i<n?1:.3);X.forEach(([u,v],j)=>{const o=u*w*(1+.10*(shum(s*1.7+j,seed)-.5)),q=j===0||j===4;m.v(p[0]-t[2]*o,p[1]+v*H+(q?-.01:0),p[2]+t[0]*o,-t[2]*(u*1.9),q?.35:1,t[0]*(u*1.9),s,u)})}for(let i=0;i<n;i++)for(let j=0;j<4;j++){const k=s0+i*5+j;m.tri(k,k+1,k+6);m.tri(k,k+6,k+5)}return m}
// шапки: берём готовую сетку из видеопамяти, все грани, что смотрят вверх, поднимаем на толщину снега и подшиваем край
function shapki(m,R,wk,names,{th=.05,up=.5,c=0xeaeff7,ok}={}){const w=R.WS[wk]?.W;if(!w)return;const gl=R.gl;
 for(const k of w.chunks){if(!names.includes(k.name))continue;const{P,N,I}=tochki(gl,w,k,1),id=new Map(),V=[],T=[],Ed=new Map();
  const vid=i=>{const x=P[i*3],y=P[i*3+1],z=P[i*3+2],q=round(x*400)+','+round(y*400)+','+round(z*400);let e=id.get(q);if(e===undefined){id.set(q,e=V.length);V.push([x,y,z,0,0,0,0,0])}const v=V[e];v[3]+=N[i*4];v[4]+=N[i*4+1];v[5]+=N[i*4+2];return e};
  for(let i=0;i<I.length;i+=3){const t=[I[i],I[i+1],I[i+2]];const a=t[0]*3,b=t[1]*3,d=t[2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[d]-P[a],vy=P[d+1]-P[a+1],vz=P[d+2]-P[a+2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,l=hypot(nx,ny,nz);if(l<1e-7||ny/l<up)continue;if(ok&&!ok(P[a],P[a+1],P[a+2]))continue;const q=t.map(vid);if(q[0]===q[1]||q[1]===q[2]||q[0]===q[2])continue;T.push(q);for(let j=0;j<3;j++){const e=q[j],f=q[(j+1)%3],g=e<f?e+'_'+f:f+'_'+e;const o=Ed.get(g);if(o)o[0]++;else Ed.set(g,[1,e,f])}}
  if(!T.length)continue;const B=new Set(),kr=[];for(const[c1,e,f]of Ed.values())if(c1===1){const a=V[e],b=V[f],dx=b[2]-a[2],dz=-(b[0]-a[0]),l=hypot(dx,dz)||1;kr.push([e,f,-dx/l,-dz/l]);for(const v of[a,b]){v[6]-=dx/l;v[7]-=dz/l}B.add(e);B.add(f)}
  m.begin('снег '+k.name,k.zone);m.cur.snow=1;m.set(MT.SNOW,c);const s=m.n,Hh=[];for(const[i,v]of V.entries()){const nn=nm3([v[3],v[4],v[5]]),o=B.has(i),l=hypot(v[6],v[7])||1,ox=o?v[6]/l:0,oz=o?v[7]/l:0,h=th*(.7+.6*shum(v[0]*3.1,v[2]*3.1+v[1]*2))*(o?.62:1)*ss(up-.15,up+.3,nn[1]);Hh.push([h,ox,oz]);m.v(v[0]+nn[0]*h*.35+ox*.008,v[1]+h,v[2]+nn[2]*h*.35+oz*.008,nn[0]*.6+ox*.8,1,nn[2]*.6+oz*.8,v[0],v[2])}
  for(const t of T)m.tri(s+t[0],s+t[1],s+t[2]);for(const[e,f,ox,oz]of kr){const a=V[e],b=V[f],q=m.n;for(const[v,i]of[[a,e],[b,f]]){const[h,x,z]=Hh[i];m.v(v[0]+x*.010,v[1]-.012,v[2]+z*.010,x,.15,z,v[0],v[1]);m.v(v[0]+x*.008,v[1]+h,v[2]+z*.008,x,.6,z,v[0],v[1]+h)}m.tri(q,q+1,q+3);m.tri(q,q+3,q+2)}m.end()}}
// ─── заготовки света ───
// нить из лампочек по готовым точкам, без провиса
function niti(m,P,{c=HOL,step=.2,r=.012,g,i=5,b=RITM.sami,wire=1,k=1,wl=6}={}){const A=along(P),n=max(1,round(A.L/(step*(Q.mob()?1.8:1)))),R=rng(floor(abs(P[0][0]*31+P[0][2]*17))+3);if(wire){m.set(M.WIRE,0x9aa0a4,.08);m.tube(P,.006,3)}for(let j=0;j<=n;j++){const s=A.L*j/n,p=A.at(s);lampa(m,...p,{c:c[j%c.length],r,g:g??r*9,i,k,ph:b+(b===RITM.volna?(s/wl)%1:R())*.99})}}
// занавес: верх — ломаная P, длина каждой нити — f(доля) в метрах
function zanaves(m,P,f,{gap=.4,step=.2,c=HOL,r=.012,g,i=4.6,b=RITM.sami,k=1,cable=1}={}){const mb=Q.mob()?1.7:1,A=along(P),n=max(1,round(A.L/(gap*mb))),R=rng(floor(abs(P[0][0]*13+P[0][1]*7))+5);if(cable){m.set(M.WIRE,0x23272b,.12);m.tube(P,.009,3)}for(let j=0;j<=n;j++){const t=j/n,p=A.at(A.L*t),h=f(t,j),q=max(1,round(h/(step*mb)));if(h<.05)continue;if(!Q.mob()){m.set(M.WIRE,0xb9c0c6,.05);m.tube([p,[p[0],p[1]-h,p[2]]],.003,3)}for(let e=0;e<=q;e++)lampa(m,p[0],p[1]-h*e/q,p[2],{c:c[(e+j)%c.length],r,g:g??r*8,i,k,ph:b+(b===RITM.kapel?(e/q*.5+t*7)%1:R())*.99})}}
// голое дерево в огнях: лампочки по стволу и по веткам до края кроны
function derevo(m,x,z,r,{c=TEP,seed=1,y0=0,n=9,gr=.13,l=.7,h}={}){const R=rng(seed*131+7),H=h??r*1.12+r*.2,mb=Q.mob();{const P=[];for(let i=0;i<=26;i++){const t=i/26,a=t*TP*5;P.push([x+cos(a)*(gr*(1-t*.5)),y0+.35+t*(H*.8-.35),z+sin(a)*(gr*(1-t*.5))])}niti(m,P,{c,step:.10,r:.009,g:.075,wire:0,b:RITM.sami})}
 for(let i=0;i<(mb?n*.6:n);i++){const a=TP*i/n+R()*.5,e=.25+R()*.8,q=r*(.72+R()*.3),y=H*(.42+.34*R()),P=[];for(let j=0;j<=7;j++){const t=j/7;P.push([x+cos(a+t*.35)*q*t*cos(e),y0+y+q*sin(e)*t*(1.15-.35*t)+sin(j*2.1+i)*.05,z+sin(a+t*.35)*q*t*cos(e)])}niti(m,P,{c,step:.13,r:.009,g:.08,wire:0,b:RITM.sami})}if(l)svet(m,x,y0+H*.9,z,c[0],l,r*2.1)}
// прожектор на земле и его пятно
const eli=(m,x,z,h,o={})=>Q.elka(m,CX+x,o.y??0,z,h,{pot:0,...o,...(Q.mob()?{gus:(o.gus??1)*1.55}:{})});

// ─── Троицкий мост и набережная ───
const oskolok=(m,x,y,z,a,w,h,t,e,q)=>{m.push().T(x,y,z).RY(a).RX(e).RZ(q);const P=[[-w*.5,-h*.3],[w*.46,-h*.3],[w*.40,h*.45],[w*.06,h*.72],[-w*.36,h*.5]],n=P.length;for(const s of[1,-1]){const b=m.n;for(const p of P)m.v(p[0],p[1],s*t,0,0,s,p[0],p[1]);for(let i=1;i<n-1;i++)s>0?m.tri(b,b+i,b+i+1):m.tri(b,b+i+1,b+i)}for(let i=0;i<n;i++){const u=P[i],v=P[(i+1)%n],l=hypot(v[0]-u[0],v[1]-u[1]),nx=(v[1]-u[1])/l,ny=-(v[0]-u[0])/l,b=m.n;for(const[g,s]of[[u,1],[u,-1],[v,-1],[v,1]])m.v(g[0],g[1],s*t,nx,ny,0,g[0],s);m.tri(b,b+1,b+2);m.tri(b,b+2,b+3)}m.pop()};
// куча снега и ледяной крошки: низкая, неровная, край сходит в лёд
const kucha=(m,x,y,z,w,d,h,seed,c=0xc3cedc)=>{const R=rng(seed*19+3),n=Q.mob()?9:15,a0=R()*TP,F=Array.from({length:n},()=>.70+R()*.6),s=m.n;m.set(MT.SNOW,c);m.v(x,y+h,z,0,1,0,x,z);for(const[r,e]of[[.42,.9],[.74,.5],[1,-.06]])for(let i=0;i<n;i++){const g=a0+i/n*TP,q=r*F[i]*(1+.14*(R()-.5)),X=cos(g)*w*.5*q,Z=sin(g)*d*.5*q;m.v(x+X,y+h*e*(e>0?.65+.7*R():1),z+Z,cos(g)*.6*r,1,sin(g)*.6*r,x+X,z+Z)}for(let i=0;i<n;i++){const j=(i+1)%n;m.tri(s,s+1+j,s+1+i);for(let k=0;k<2;k++){const a=s+1+k*n+i,b=s+1+k*n+j;m.tri(a,b,b+n);m.tri(a,b+n,a+n)}}};
const TOR=(m,x,z,r,seed,y=WY,hk=1,n=Q.mob()?5:11)=>{const R=rng(seed);for(let i=0;i<n;i++){const a=R()*TP,q=r*sqrt(R()),w=(.5+R()*1.1)*hk,h=(.35+R()*.95)*hk;m.set(MT.ICE,[0xb3cbd6,0xc6d8e0,0x9dbccb][i%3]);oskolok(m,x+cos(a)*q,y+.05,z+sin(a)*q,R()*TP,w,h,.05+R()*.06,(R()<.5?1:-1)*(PI/2-.2-R()*R()*1.15),(R()-.5)*.7)}kucha(m,x,y,z,r*2.9,r*(1.7+R()*.9),.16+r*.10,seed)};
// гряда торосов: кучи ломаного льда через разные промежутки, между ними ровный лёд. Сплошным валом она читалась трубой
const gryada=(m,P,y,seed)=>{const A=along(P.map(p=>[p[0],y,p[1]])),R=rng(seed*7+11);for(let s=R()*5,i=0;s<A.L;i++){const p=A.at(s),k=.3+R()*R()*1.1,w=.7+k*1.7;TOR(m,p[0]+(R()-.5)*3.6,p[2]+(R()-.5)*3.6,w,seed*41+i*7,y,.6+k*.8,Q.mob()?3:4+(k*5|0));s+=w*(1.3+R()*R()*4.5)}};
// плавучая льдина: угловатая плита вровень с водой
const ldina=(m,x,z,r,seed)=>{const R=rng(seed*53+7),n=5+(R()*3|0),V=[],f=.62+R()*.4;for(let i=0;i<n;i++){const g=(i+(R()-.5)*.5)/n*TP,k=r*(.74+R()*.5);V.push([cos(g)*k,sin(g)*k*f])}m.push().T(x,0,z).RY(R()*TP).RX((R()-.5)*.06).RZ((R()-.5)*.06);m.set(MT.SNOW,0xb7c4d3);const s=m.n;m.v(0,.10,0,0,1,0,0,0);for(const v of V)m.v(v[0]*.95,.09,v[1]*.95,0,1,0,v[0],v[1]);for(let i=0;i<n;i++)m.tri(s,s+1+(i+1)%n,s+1+i);m.set(MT.SNOW,0x7f97a8);for(let i=0;i<n;i++){const u=V[i],v=V[(i+1)%n],l=hypot(v[0]-u[0],v[1]-u[1])||1,nx=(v[1]-u[1])/l,nz=-(v[0]-u[0])/l,b=m.n;for(const[g,k,y]of[[u,.95,.09],[v,.95,.09],[v,1,-.05],[u,1,-.05]])m.v(g[0]*k,y,g[1]*k,nx,.25,nz,g[0],y);m.tri(b,b+1,b+2);m.tri(b,b+2,b+3)}m.pop()};
function most(m,K){m.zone='br';(m.led??={}).br=WY+1.7;const X=x=>BX+x;
 // снег на перилах, кусками между канделябрами
 K.begin(m,'снег перила',{snow:1});const cut=[-219,-203,-145,-63.2,38.6,120.4,180.4];for(const s of[-1,1])for(let i=0;i<cut.length-1;i++){if(i===0)continue;K.begin(m,'снег перила '+i,{snow:1});const a=cut[i]+.6,b=cut[i+1]-.6;polosa(m,[[X(a),1.305,s*11.45],[X(b),1.305,s*11.45]],.125,.062,{seed:i+s*9,step:.34,golo:.2});polosa(m,[[X(a),.17,s*11.05],[X(b),.17,s*11.05]],.75,.20,{seed:i*3+s,step:.8,golo:.05})}
 // парапет набережной и спуски: снег подушками
 for(const s of[-1,1]){K.begin(m,'снег набережная '+s,{snow:1});const L=(P,y,w,h,e,d=0,o={})=>polosa(m,(d?sdv(P,d):P).map(p=>[X(p[0]),y,p[1]*s]),w,h,{seed:e+s,step:.5,golo:0,...o}),N=NIZ[s];L(STEN,1.355,.54,.15,20);L(LAV,1.115,.54,.16,22);L(LAV,.585,.5,.13,24,.57);L(N,.995,.56,.16,26);L(N.slice(3),.17,1.1,.30,31,.95,{step:.8});L(KRAJ[s].slice(2),WY+.05,2.2,.65,40,-.95,{step:1.3})}
 // огни: линия по нижнему поясу пролётов — видна с обоих берегов — и спираль на фонарных столбах
 for(let i=1;i<5;i++){const a=PIERS[i][1]+.8,b=PIERS[i+1][0]-.8,n=round((b-a)/2.2);K.begin(m,'огни пролёт '+i);for(const s of[-1,1]){const P=Array.from({length:n+1},(_,j)=>{const x=lerp(a,b,j/n);return[X(x),lineY(x)-.12,s*12.05]});niti(m,P,{c:[0xffd9a0,0xffe6c0],step:1.1,r:.045,g:.55,b:RITM.rovno,i:4,wire:0,k:.8})}}
 for(const x of MALY){if(abs(x)>200)continue;K.begin(m,'огни столб '+x);for(const s of[-1,1]){const P=[];for(let i=0;i<=40;i++){const t=i/40,a=t*TP*7;P.push([X(x)+cos(a)*.12,1.55+t*2.3,s*11.4+sin(a)*.12])}niti(m,P,{c:TEP,step:.085,r:.010,g:.09,b:RITM.volna,wl:3,wire:0});svet(m,X(x),2.6,s*10.9,TEP[0],.55,5)}}
 // лёд у опор: взломанный, с шапками; ниже по течению чёрная вода
 for(const[a,b]of PIERS.slice(1,6)){const x=(a+b)/2,w=(b-a)/2;K.begin(m,'снег торосы '+round(x),{snow:1});for(const[dx,dz,r]of[[-w-2.4,-13,2.4],[w+2.2,-15,2.6],[0,-19.5,3.2],[-w-2,9,1.8],[w+2.6,6,2.2],[-w-5,-23,2],[w+5.5,-24,2.6]])TOR(m,X(x+dx),dz,r,round(x*7+dx*13+dz*3))}
 // ниже опор течение не даёт льду встать: чёрные языки с белой кромкой
 for(const[i,q]of VODA.entries()){K.begin(m,'снег вода '+i,{snow:1});voda(m,q[0],WY+.034,q[1],q[2],q[3],q[4]??0,i+3)}
 // гряды торосов вдоль фарватера
 for(const[i,G0]of[[[-250,-46],[-205,-62],[-160,-58],[-112,-83],[-60,-80],[-14,-104],[40,-98]],[[-262,36],[-214,52],[-150,47],[-96,66],[-30,60],[22,82]],[[60,-150],[88,-196],[120,-214],[146,-262]]].entries())for(let j=0;j<G0.length-1;j++){K.begin(m,'снег гряда '+i+j,{snow:1});const[a,b]=[G0[j],G0[j+1]];gryada(m,[[X(a[0]),a[1]],[X(lerp(a[0],b[0],.5))+2.5*sin(j*9+i),lerp(a[1],b[1],.5)+3*cos(j*7)],[X(b[0]),b[1]]],WY,i*100+j)}
 // вмёрзший кораблик: гирлянда от носа до кормы и сугроб вокруг
 K.begin(m,'снег кораблик',{snow:1});{const b=LODKA;m.push().T(b.x,WY,b.z).RY(b.a);for(const s of[-1,1])polosa(m,[[-9,.10,s*2.7],[-3,.12,s*3.2],[5,.12,s*3.1],[10.5,.1,s*1.6]],1.6,.5,{seed:51+s,step:.7,golo:0});m.pop()}
 K.begin(m,'огни кораблик');{const b=LODKA;m.push().T(b.x,WY,b.z).RY(b.a);K.garland(m,[[-11,2.0,0],[-3,4.6,0],[4,4.6,0],[11.5,2.1,0]],{c:Q.RAZNO,step:.42,r:.022,b:RITM.sami,sag:.35,l:.5,le:6,g:.2});m.pop()}
 // следы по льду: кто-то ходил пешком к крепости и вернулся
 K.begin(m,'снег следы',{snow:1});Q.sledy(m,[[X(-286),-30],[X(-250),-62],[X(-196),-90],[X(-120),-126],[X(-40),-160],[X(60),-215],[X(130),-262]],WY+.045,{step:.8,w:.24});Q.sledy(m,[[X(-287),-33],[X(-240),-80],[X(-206),-120],[X(-214),-150],[X(-262),-140],[X(-294),-86]],WY+.045,{step:.8,w:.22,seed:4});
 // ящик с салютом у перил: фитиль уходит вниз, на лёд
 K.begin(m,'салют на мосту');yaschik(m,X(SAL.br[0]),.16,SAL.br[1],.1);m.set(M.WIRE,0x7d2a1c,.14);m.tube(nit([[X(SAL.br[0]),.58,SAL.br[1]],[X(SAL.br[0])+.1,1.36,-11.45],[X(SAL.br[0])+.25,.2,-11.72],[X(SAL.br[0])+3,WY+.4,-14]],.02),.008,4)}
// картонная батарея салюта: коробка, трубки, снег сверху не лежит — её только что вынесли
function yaschik(m,x,y,z,ry){m.push().T(x,y,z).RY(ry);m.set(M.SMOOTH,0xa8231c);m.box(-.24,0,-.17,.24,.40,.17,'xXYzZ',1);m.set(M.SMOOTH,0xe9c65a);m.box(-.245,.25,-.175,.245,.30,.175,'xXzZ',1);for(const s of[-1,1])Q.zvezda(m,0,.145,s*.178,.075,{c:0xe9c65a,f:0,n:6});for(let i=0;i<5;i++)for(let j=0;j<3;j++){m.set(M.SMOOTH,0x2a2422);m.push().T(-.19+i*.095,.40,-.10+j*.10);m.lathe([[.036,-.02],[.036,.045],[.028,.045],[.027,.0],[0,.0]],8);m.pop()}m.pop()}
// парапет Адмиралтейской набережной у Сенатской — те же точки, что в center_data.js
const PARAPET=[[-198.7,46.6],[-196.5,45.3],[-194.4,45.3],[-190.4,46.3],[-188.5,46],[-138.5,10.7],[-100.3,-18.1],[-99.6,-19.6],[-99.7,-22.9],[-99,-24.6],[-96.2,-26.7],[-94.9,-27.5],[-93.1,-27.8],[-90,-26.8],[-88.1,-26.7],[-47.3,-56.2],[-49,-58.6],[-45.6,-61.2],[-44.3,-62.8],[-44.1,-65],[-44.8,-66.8],[-46.2,-68.9],[-24.9,-84.7],[-22.8,-82.4],[-21,-81.5],[-18.7,-81.6],[-16.7,-82.3],[-13.8,-84.2],[-12.2,-81.9],[3.8,-93.2],[4.5,-94.8],[4.9,-98.1],[5.7,-99.9],[7.5,-101.3],[9.5,-102.5],[11.2,-102.7],[14.2,-102],[15.8,-102.1],[39.1,-119.1],[39,-120.1],[43.7,-123.6],[44.2,-123],[44.5,-123.1]];
const LODKA={x:BX+286.6,z:-66,a:1.72};
const SAL={br:[-41,-10.75],med:[-23.5,-33.5]};
// ─── Всадник ───
function vsadnik(m,K){const R=K.G.R,X=x=>CX+x;m.zone='cen';(m.led??={}).cen=CW+1.7;shapki(m,R,'cen',['всадник'],{th:.055,up:.55});shapki(m,R,'cen',['камень'],{th:.06,up:.80,c:0xdde4ee,ok:(x,y,z)=>y>3.7});shapki(m,R,'cen',['скамейки'],{th:.05,up:.8,ok:(x,y,z)=>hypot(x-CX,z)<230});shapki(m,R,'cen',['тумбы','ограда'],{th:.035,up:.75,ok:(x,y,z)=>hypot(x-CX,z)<120&&y>.25});
 // следы вокруг решётки и к воде
 K.begin(m,'снег следы площадь',{snow:1});const ov=(k,a0,a1,n)=>Array.from({length:n},(_,i)=>{const t=lerp(a0,a1,i/(n-1)),x=cos(t)*17.5*k,z=sin(t)*20.5*k,c=cos(.57),s=sin(.57);return[X(x*c-z*s),x*s+z*c]});Q.sledy(m,ov(1.12,-2.6,1.4,26),.022,{seed:3});Q.sledy(m,ov(1.2,-3.0,-.4,18),.022,{seed:8,w:.2});Q.sledy(m,[[X(-14),-21],[X(-22),-29],[X(-30),-40],[X(-36),-50],[X(-40),-55]],.022,{seed:5});Q.sledy(m,[[X(-15.5),-20.5],[X(-24),-27.5],[X(-32),-38],[X(-39),-48],[X(-43),-52]],.022,{seed:6,w:.15,step:.52});Q.sledy(m,[[X(20),12],[X(34),4],[X(52),-6],[X(76),-12]],.032,{seed:9});
 // вал снега у поребрика и на парапете
 K.begin(m,'снег парапет',{snow:1});polosa(m,PARAPET.map(p=>[X(p[0]),.955,p[1]]),.55,.15,{seed:60,step:.5,golo:0});polosa(m,[[X(47.6),.955,-125.4],[X(63.5),.955,-136.7]],.55,.15,{seed:61,step:.5,golo:0});
 // деревья сквера за спиной у Петра
 for(const[i,[x,z]]of[[23.4,-35.2],[21.6,-29.4],[26.9,-27.1],[28.8,-18.2],[35.6,-13.5],[42.8,-7.2],[41.1,-.7],[42.8,10],[40,18],[40.3,23.8],[37.9,30.2],[35.6,48.6]].entries()){if(i%2)continue;K.begin(m,'огни деревья Сенатской '+i);derevo(m,X(x),z,4.2,{seed:i+3,h:5.6,n:8,gr:.2,l:.5})}
 // торосы под набережной
 for(const[i,[x,z]]of[[-120,-30],[-96,-52],[-70,-64],[-52,-84],[-20,-104],[8,-128],[36,-140],[-60,-110],[-20,-150],[30,-190]].entries()){K.begin(m,'снег торосы С'+i,{snow:1});TOR(m,X(x),z,1.6+(i%4)*.6,300+i,CW)}
 K.begin(m,'салют у Всадника');yaschik(m,X(SAL.med[0]),0,SAL.med[1],-.5)}
// ─── Исаакиевская площадь ───
function isaakiy(m,K){const R=K.G.R,X=x=>CX+x;m.zone='cen';shapki(m,R,'cen',['скамейки сквера'],{th:.055,up:.8});shapki(m,R,'cen',['тумбы сквера','ограда сквера','львы'],{th:.04,up:.7});
 K.begin(m,'ель Исаакий');eli(m,ELI[0],ELI[1],14,{y:.05,c:[0xd6e4ff,0xf2f6ff,0xbfd4ff],star:0,toys:.6,tc:[0xc9d4e6,0x2a5fb0,0xe8ecf4],seed:11,gus:.62,lights:.85,r:.034,g:.36,l:3.2,b:RITM.sami,i:6});Q.snezhinka(m,X(ELI[0]),14.9,ELI[1],1.0,{c:[0xeaf2ff,0xcfe0ff],ry:.25,step:.085,rm:.022,l:1.2});
 K.begin(m,'снег под елью',{snow:1});Q.sugrob(m,X(ELI[0]),.04,ELI[1],7.5,7.2,.55,{seed:4});
 // низкие ёлочки в снегу вокруг, тёплые
 for(let i=0;i<7;i++){const a=i/7*TP+.3,x=ELI[0]+cos(a)*6.6,z=ELI[1]+sin(a)*6.6;K.begin(m,'ёлочки Исаакий '+i);eli(m,x,z,1.7+.5*((i*7)%3)/2,{y:.12,seed:20+i,star:0,toys:.7,lights:1,c:TEP,l:.55,gus:.45})}
 K.begin(m,'снег ёлочки',{snow:1});for(let i=0;i<7;i++){const a=i/7*TP+.3;Q.sugrob(m,X(ELI[0]+cos(a)*6.6),.03,ELI[1]+sin(a)*6.6,1.9,1.8,.26,{seed:30+i})}
 // деревья сквера в жёлтых огнях
 const T=IS.tree.filter(t=>t[2]>3.7);for(const[i,[x,z,r]]of T.entries()){if(i%3===2)continue;K.begin(m,'огни деревья Исаакий '+i);derevo(m,X(x),z,r*.92,{seed:i+40,n:8,l:.65})}
 // светящийся цветок на втором газоне
 K.begin(m,'огни цветок');{const[x,z]=[306,402];m.push().T(X(x),.08,z);for(let r=0;r<2;r++)for(let i=0;i<8;i++){const a=(i+r*.5)/8*TP,P=[];for(let j=0;j<=8;j++){const t=j/8,q=r?.35+1.0*sin(t*1.9):.4+1.75*sin(t*1.75),y=r?.2+2.5*t:.1+1.5*t*(1.25-.25*t);P.push([cos(a)*q,y,sin(a)*q])}niti(m,P,{c:HOL,step:.10,r:.013,g:.12,b:RITM.volna,wl:5})}m.pop();svet(m,X(x),1.4,z,HOL[0],1.4,8)}
 // вал снега вдоль дорожек
 K.begin(m,'снег валы',{snow:1});for(const[r,a0,a1,s]of[[RND[2]+.9,-2.2,.1,1],[RND[2]+.9,.7,3.2,2]]){const P=[];for(let i=0;i<=26;i++){const a=lerp(a0,a1,i/26);P.push([X(RND[0]+cos(a)*r),.02,RND[1]+sin(a)*r])}Q.val(m,P,.9,.34,{seed:s})}}
const ELI=[RND[0]+5.5,RND[1]-6];
// ─── Дом Зингера и Невский ───
const fr=m=>{m.T(CX+SG.o[0],0,SG.o[1]);const u=SG.u,v=SG.v;m.mul([u[0],0,-v[0],0,1,0,u[1],0,-v[1]]);return m};
// оси простенков и окон — как у фасада в center.js: шесть осей на Невский, двенадцать на канал
const ZN=k=>29.45-26.05/5*k,ZK=k=>1.23+51.96/12*k,NU=v=>-.77+1.17*(v-2.06)/27.39;
function zinger(m,K){m.zone='cen';const F=(name,f)=>{K.begin(m,name);m.push();fr(m);f();m.pop()},H=23.2,o=.82,N=(v,d=0)=>[NU(v)-d,-v];
 // бахрома по карнизу: Невский, скруглённый угол, канал
 const li=(t,j)=>1.45*[1,.35,.7,.28,.86,.5][j%6];
 F('Зингер бахрома Н',()=>{zanaves(m,[[NU(29.3)-o,H,-29.3],[NU(2)-o,H,-2]],li,{gap:.30,step:.17,r:.014,g:.14});for(let i=0;i<5;i++)svet(m,-2.6,H-1.6,-4-i*6,HOL[0],1.1,8)});
 F('Зингер бахрома К',()=>{zanaves(m,[[NU(2)-o,H,-2],[-.9,H,.3],[1.2,H,o],[53,H,o]],li,{gap:.34,step:.18,r:.014,g:.14});for(let i=0;i<8;i++)svet(m,4+i*6.5,H-1.6,2.4,HOL[0],1.1,8)});
 // клинья света на простенках: широкие сверху, к низу одна нить
 const klin=(p,d,top,hh)=>{const n=7,W=1.3;zanaves(m,[[p[0]-d[0]*W/2,top,p[1]-d[1]*W/2],[p[0]+d[0]*W/2,top,p[1]+d[1]*W/2]],t=>hh*(1-Math.pow(abs(t*2-1),.8)*.86),{gap:W/(n-1),step:.24,r:.013,g:.13,cable:0,b:RITM.kapel})};
 F('Зингер клинья Н',()=>{for(let k=1;k<5;k++)klin(N(ZN(k),.62),[0,-1],20.8,11)});F('Зингер клинья К',()=>{for(let k=1;k<12;k++)klin([ZK(k),.62],[1,0],20.8,11)});
 // угол: сеть до вывески
 F('Зингер угол',()=>{zanaves(m,[[-1.45,20.9,-2.3],[-1.05,20.9,-.75],[-.2,20.9,.28],[1.35,20.9,.68]],(t,j)=>10.8-(j%2)*1.6,{gap:.36,step:.26,r:.014,g:.14,cable:0,b:RITM.kapel});svet(m,-2.2,15,1.6,HOL[0],2.4,12);svet(m,-2.2,8,1.6,HOL[0],1.8,10)});
 // витрины первого этажа: дуга из лампочек вокруг проёма, понизу еловая гирлянда, наверху венок
 const ar=(p,d,W)=>{const r=hw(W),P=[],n=30;for(let i=0;i<=n;i++){const t=i/n,q=t<.32?[-r-.07,lerp(1.0,5.5,t/.32)]:t>.68?[r+.07,lerp(5.5,1.0,(t-.68)/.32)]:ark(r,PI*(1-(t-.32)/.36),.07);P.push([p[0]+d[0]*q[0],q[1],p[1]+d[1]*q[0]])}niti(m,P,{c:HOL,step:.13,r:.011,g:.09,b:RITM.volna,wl:7})};
 F('Зингер арки Н',()=>{for(let k=0;k<5;k++){const v=ZN(k+.5);ar(N(v,.27),[0,-1],26.05/5);svet(m,NU(v)-1.9,2.6,-v,TEP[0],.8,5)}});F('Зингер арки К',()=>{for(let k=0;k<12;k++)ar([ZK(k+.5),.27],[1,0],51.96/12)});
 // у двери венок выше, над раковиной, а хвои на подоконнике нет
 F('Зингер хвоя',()=>{for(let k=0;k<5;k++){const v=ZN(k+.5),u=NU(v)-.18,d=k===2;if(!d)K.hvoya(m,[[u,1.03,-v-1.5],[u-.03,.93,-v],[u,1.03,-v+1.5]],{r:.08,lights:1,toys:1,l:.25,seed:k+3});K.wreath(m,u-.05,d?5.9:5.15,-v,.42,{ry:-PI/2,lights:.7,seed:k})}});
 F('снег Зингер карниз',()=>{m.cur.snow=1;const L=(d,y,w,h,sd)=>polosa(m,[[NU(29.3)-d,y,-29.3],[NU(2)-d,y,-2],[-.4-d*.7,y,d*.7-.6],[1.2,y,d],[53,y,d]],w,h,{seed:sd,step:.7,golo:0});L(.62,H+.57,.5,.14,71);L(.28,H+1.51,.42,.13,72)});
 // купол: тёплые нити по рёбрам
 F('Зингер купол',()=>{const[u,v]=SG.dome;for(let k=0;k<6;k++){const g=(45+60*k)*PI/180;for(const e of[-.11,.11]){const P=[];for(let i=0;i<=14;i++){const y=.4+i/14*7.4,r=dr(y)+.16;P.push([u+cos(g+e)*r,SG.fl+y,-v+sin(g+e)*r])}niti(m,P,{c:TEP,step:.16,r:.012,g:.11,b:RITM.volna,wl:9})}}})}
// перетяжка поперёк проспекта: тёплая волна нитей и три снежинки
function peret(m,v,blz){const n=blz?.46:.8,P=nit([[-37.2,12.6,-v],[-1.9,12.6,-v]],1.0,16);zanaves(m,P,(t,j)=>.35+1.25*pow2(sin(t*PI*4))+.25*(j%2),{gap:n,step:blz?.2:.4,c:TEP,r:blz?.014:.03,g:blz?.13:.32,b:RITM.sami});for(const[t,r]of[[.25,.72],[.5,.95],[.75,.72]]){const x=lerp(-37.2,-1.9,t);if(blz)Q.snezhinka(m,x,12.6-4*t*(1-t)-1.05-r*.55,-v,r,{c:HOL,ry:PI/2*0,step:.075,rm:.013,l:.9});else oreol(m,x,10.6,-v,1.5,HOL[0],.7)}}
const pow2=x=>x*x;
// консоль на фонарном столбе: белый фонтан и красный шар над ним
function fontan(m,x,y,z,ry){m.push().T(x,y,z).RY(ry);for(const s of[-1,1])for(let k=0;k<4;k++){const w=.28+k*.24,h=1.5-k*.17,P=[];for(let i=0;i<=9;i++){const t=i/9;P.push([s*(.05+w*t*(1.1-.1*t)),h*sin(min(1,t*1.12)*PI*.78)*1.02-(k*.02),0])}niti(m,P,{c:HOL,step:.09,r:.010,g:.085,b:RITM.volna,wl:3.4,wire:!Q.mob()})}m.set(MT.BALL,0xc4261c,1);m.sphere(0,1.74,0,.17,12);niti(m,[[-.17,1.74,0],[-.12,1.86,0],[0,1.91,0],[.12,1.86,0],[.17,1.74,0],[.12,1.62,0],[0,1.57,0],[-.12,1.62,0],[-.17,1.74,0]],{c:[0xff5a40],step:.09,r:.008,g:.08,b:RITM.rovno});m.pop()}
function nevskiy(m,K){m.zone='cen';for(const v of[14,44,76,108,-20,-50]){K.begin(m,'перетяжка '+v);m.push();fr(m);peret(m,v,abs(v-20)<62);m.pop()}
 // дальше по проспекту — только огни: их видно с купола
 for(const[a,b]of[[-900,-330],[-330,-80],[140,430],[430,900]]){K.begin(m,'огни проспекта '+a);m.push();fr(m);for(let v=a;v<b;v+=30)for(const u of[-35.5,-8.6])oreol(m,u,8,-v,.95,0xffc07a,.8);for(let v=a+20;v<b;v+=52)for(let i=0;i<=12;i++)oreol(m,lerp(-37,-2,i/12),12.4-4*(i/12)*(1-i/12)*.9-(i%2)*.7,-v,.8,i%4===2?HOL[0]:TEP[0],.6);m.pop()}
 for(let i=0;i<8;i++){const u=-84+28*i;for(const[j,x,z]of[[0,1300+u*.966,95+u*.26],[1,1309+u*.966,122+u*.26]]){if(hypot(x-1318,z-95)>75&&Q.mob())continue;K.begin(m,'консоль '+i+j);fontan(m,CX+x,5.0,z,.262)}}
 // Казанский: ель у фонтана, гирлянды на деревьях сада
 K.begin(m,'ель Казанский');eli(m,KAZ[0],KAZ[1],12,{y:.05,c:[0xe4f0ff,0xc8ffe6,0xdfe9ff],star:0xe4efff,sr:.62,seed:17,toys:.45,tc:[0xdfe6ee,0xc4261c,0xd9a62e],gus:.62,lights:.85,r:.032,g:.33,l:3});K.begin(m,'снег ель Казанский',{snow:1});Q.sugrob(m,CX+KAZ[0],.03,KAZ[1],6.4,6.2,.5,{seed:9});
 for(const[i,[x,z]]of[[1244.6,124.9],[1247.4,130],[1254.2,138.5],[1250.4,161.7],[1251,169],[1290.3,143.3],[1288.7,156],[1288.6,161.9],[1278.4,179.2],[1287.4,173.2],[1306,144],[1312.9,140.5]].entries()){K.begin(m,'огни Казанский сад '+i);derevo(m,CX+x,z,3.4,{seed:i+80,n:8,h:4.5,l:.55,c:i%2?TEP:HOL})}
 shapki(m,K.G.R,'cen',['полководцы','терраса'],{th:.06,up:.7,c:0xb9c4d2})}
const KAZ=[1262,152];
// ─── Фонтанка, мост Белинского ───
function fontanka(m,K){m.zone='fon';const p=(s,t,y)=>{const q=fw(s,t);return[q[0],y+arch(s),q[1]]};
 shapki(m,K.G.R,'fon',['мост балка','мост решётка'],{th:.045,up:.8,ok:(x,y,z)=>y>.98});
 for(const t of[-1,1]){K.begin(m,'огни мост Ф'+t);for(const[a,b]of[[-27,-8.8],[-5.25,5.25],[8.8,27]]){const n=round((b-a)/2.6),O=Array.from({length:n+1},(_,i)=>p(lerp(a,b,i/n),t*9.55,1.05));K.garland(m,O,{c:TEP,step:.17,r:.013,g:.115,sag:.30,b:RITM.volna,l:.62,le:5});K.garland(m,O,{c:[0xffd9a8],step:.17,r:.011,g:.09,sag:.52,b:RITM.sami,l:0})}
  // снизу, по кромке пролёта: линию видно с воды и с набережных
  niti(m,Array.from({length:25},(_,i)=>p(lerp(-20,20,i/24),t*(BR.R+.12),-.35)),{c:[0xffd9a0],step:.55,r:.03,g:.32,b:RITM.rovno,i:4,wire:0,k:.8})}
 // лёд у стенок
 for(const[P,s]of[[WEST,1],[EAST,-1]])for(let i=1;i<P.length-2;i++){const[a,b]=[P[i],P[i+1]];K.begin(m,'снег лёд Ф'+s+i,{snow:1});polosa(m,[[FX+a[0]+s*1.1,FW+.03,a[1]],[FX+b[0]+s*1.1,FW+.03,b[1]]],2.3,.42,{seed:90+i+s,step:1.2,golo:0});const L=hypot(b[0]-a[0],b[1]-a[1]);for(let k=0;k<min(3,L/22);k++){const t=(k+.6)/min(3,L/22)*.9;TOR(m,FX+lerp(a[0],b[0],t)+s*(1.9+k%2*.7),lerp(a[1],b[1],t),.8+(k%3)*.2,400+i*20+k+s,FW,.55)}}
 // лыжня посередине и следы рыбака: пришёл с набережной, уходить не собирается
 K.begin(m,'снег следы Ф',{snow:1});{const Z=[150,100,60,24,-14,-60,-120,-200,-300,-400],mid=(P,z)=>{let i=0;while(i<P.length-2&&z>P[i+1][1])i++;const[a,b]=[P[i],P[i+1]];return a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1])},L=Z.map(z=>[FX+mid(WEST,z)*.62+mid(EAST,z)*.38,z]);for(const o of[-.14,.14]){m.set(MT.STEP,0x8f9cb2,.5);const s0=m.n,A=along(L.map(p=>[p[0]+o,FW+.03,p[1]])),n=Q.mob()?70:160;for(let i=0;i<=n;i++){const p=A.at(A.L*i/n);for(const q of[-.045,.045])m.v(p[0]+q,p[1],p[2],0,1,0,q<0?.12:.88,.5)}for(let i=0;i<n;i++){const k=s0+i*2;m.tri(k,k+1,k+3);m.tri(k,k+3,k+2)}}const f=fw(.6,13.4);Q.sledy(m,[[FX+mid(WEST,58)+1.5,58],[FX-9,40],[f[0]-.6,f[1]+2],[f[0]+.4,f[1]+.3]],FW+.035,{step:.7,w:.2})}
 // полынья под мостом: чёрная вода с рваным краем, в ней утки
 K.begin(m,'снег полынья',{snow:1});voda(m,FX+POL[0],FW+.035,POL[1],POL[2],POL[3],-.35,1)}
const POL=[9,-22,5.2,3.4];
// чёрные языки воды у Троицкого: x, z, полуширина, полудлина, поворот
const VODA=[[BX-145,-37,5.2,21,.05],[BX-63.2,-44,6.4,27,-.04],[BX+38.6,-40,6,24,.06],[BX+120.4,-34,4.6,18,-.03],[BX-100,30,3.4,9,.5],[BX+2,34,4.2,8,-.4]];
// Берег воды рисует шейдер (shaders.js, M==31): прозрачность вершины говорит, насколько тут открыто, 0 — вода, 1 — такой же лёд, как вокруг. Поэтому края рваные и шва нет. Внутри плавают обломки
function voda(m,x,y,z,a,b,ry,seed){const R=rng(seed*77),n=28,V=[];for(let i=0;i<n;i++){const g=i/n*TP,k=1+.20*sin(g*2+seed)+.13*sin(g*5+seed*2)+(R()-.5)*.2;V.push([cos(g)*a*k,sin(g)*b*k])}m.push().T(x,y,z).RY(ry);const s=m.n,W=al=>m.set(M.WATER,0x2c3f46,al),kx=1+(.7+a*.22)/a,kz=1+(.7+a*.22)/b;W(0);m.v(0,0,0,0,1,0,0,0);for(const[qx,qz,al]of[[.55,.55,.06],[1,1,.5],[kx,kz,1]]){W(al);for(const v of V)m.v(v[0]*qx,0,v[1]*qz,0,1,0,v[0],v[1])}for(let i=0;i<n;i++){const j=(i+1)%n;m.tri(s,s+1+j,s+1+i);for(let k=0;k<2;k++){const p=s+1+k*n+i,q=s+1+k*n+j;m.tri(p,q,q+n);m.tri(p,q+n,p+n)}}for(let i=0;i<(Q.mob()?6:12);i++){const v=V[R()*n|0],q=.45+R()*.55;ldina(m,v[0]*q,v[1]*q,min(a*.30,.3+R()*R()*1.3),seed*31+i)}m.pop()}
// ─── вещи ───
// утка: сидит на воде; начало координат — у воды, вперёд +z
const utka=sel=>m=>{const T=sel?[0x6d6f70,0x1f5a3a,0x5a2f1c]:[0x6b543a,0x7a6146,0x5e4830];m.set(M.SMOOTH,T[0]);m.push().T(0,.05,0).S(.72,.62,1);m.sphere(0,.02,-.02,.17,12);m.pop();m.set(M.SMOOTH,T[2]);m.push().T(0,.055,.09).S(.7,.62,.8);m.sphere(0,.02,0,.13,10);m.pop();m.set(M.SMOOTH,T[1]);m.tube([[0,.09,.13],[0,.16,.17],[0,.205,.175]],t=>.045-.008*t,8);m.sphere(0,.225,.185,.05,10);if(sel){m.set(M.SMOOTH,0xe8e8e2);m.tube(Array.from({length:9},(_,i)=>[cos(i/8*TP)*.043,.155,.165+sin(i/8*TP)*.043]),.008,4)}m.set(M.SMOOTH,sel?0xc9b23c:0xb0803a);m.push().T(0,.215,.235).S(.9,.32,1.3);m.sphere(0,0,.015,.026,7);m.pop();m.set(M.SMOOTH,T[0]);m.tube([[0,.08,-.15],[0,.115,-.23]],t=>.035*(1-t*.7),5)};
export const props={yaschik:m=>yaschik(m,0,0,0,0),utka:utka(1),utochka:utka(0),
 // бенгальский огонь: проволока в руке, искры рисуются отдельно
 bengal:m=>{m.set(M.METAL,0x8a8d90);m.tube([[0,-.06,0],[0,.10,0]],.0022,4);m.set(M.SMOOTH,0x55524e);m.tube([[0,.09,0],[0,.27,0]],.0042,5)},
 // удочка для подлёдного лова и ящик, на котором сидят
 udochka:m=>{m.set(M.SMOOTH,0xd8641e);m.tube([[0,-.02,0],[0,.02,.09]],.012,6);m.set(M.SMOOTH,0x1d1f22);m.tube([[0,.02,.09],[0,.05,.36]],t=>.004-.002*t,5);m.set(M.WIRE,0xdfe6ea,.04);m.tube([[0,.05,.36],[0,-.62,.38]],.002,3)},
 rybyaschik:m=>{m.set(M.TIN,0x4b6472);m.rbox(-.24,0,-.16,.24,.36,.16,.02,1);m.set(M.LEATHER,0x3a2c20);m.rbox(-.23,.355,-.15,.23,.40,.15,.02,1);m.set(M.LEATHER,0x55402e);m.tube([[-.2,.33,.165],[-.1,.12,.19],[.1,.12,.19],[.2,.33,.165]],.012,5)},
 // ёлка, перетянутая сеткой: узкая, лапы прижаты вверх
 elkavsetke:(m,K)=>{const R=rng(9);m.set(M.WOOD,0x5a4030);m.tube([[0,0,0],[0,.22,0]],.035,7);m.set(M.SMOOTH,0x0d150c);m.lathe([[.07,.12],[.12,.4],[.11,1.0],[.05,1.55],[0,1.7]],9);for(let i=0;i<74;i++){const t=i/74,y=.14+t*1.42,a=i*2.4,r=.16*(1-t*.75);K.lapa(m,[cos(a)*r*.5,y,sin(a)*r*.5],[cos(a)*r*.7,.26,sin(a)*r*.7],{w:.62,c:Q.hex(0x2f4a2a).map(v=>v*(.8+R()*.5)),droop:0,iz:.013,mid:[0,y-.1,0],seg:2})}m.set(M.WIRE,0xe6e2d6,.05);for(const s of[-1,1])for(let k=0;k<5;k++){const P=[];for(let i=0;i<=30;i++){const t=i/30,r=.20*(1-t*.78)+.012,a=k*TP/5+s*t*9;P.push([cos(a)*r,.2+t*1.45,sin(a)*r])}m.tube(P,.0035,3)}},
 // красная шапка с опушкой и борода на резинке
 borodach:m=>{m.set(M.LEATHER,0xa9141a);m.tube([[0,.075,-.012],[0,.15,-.02],[.02,.21,-.05],[.05,.235,-.10],[.075,.20,-.145]],t=>.112*(1-t*.72),12);m.set(MT.SNOW,0xeef0f4);m.tube(Array.from({length:19},(_,i)=>{const a=i/18*TP;return[cos(a)*.103,.072+.012*sin(a),-.012+sin(a)*.118]}),.027,8);m.sphere(.082,.185,-.16,.034,9);const R=rng(31);for(let i=0;i<34;i++){const t=i/33*2-1,a=t*1.25,y0=-.045-.05*(1-t*t),l=.10+.13*(1-t*t)+R()*.03,x=sin(a)*.082,z=cos(a)*.088+.006;m.tube([[x,y0,z],[x*1.04+R()*.01,y0-l*.5,z+.018],[x*.72+(R()-.5)*.02,y0-l,z+.012*(1-abs(t))]],q=>.020*(1-q*.75),6)}for(const s of[-1,1])m.tube([[s*.006,-.038,.112],[s*.036,-.046,.108],[s*.062,-.066,.090]],q=>.013*(1-q*.6),6)},
 lunka:m=>{m.set(MT.BULB,0x0d1a21);const s=m.n;m.v(0,.012,0,0,1,0,0,.2);for(let i=0;i<16;i++)m.v(cos(i/16*TP)*.10,.012,sin(i/16*TP)*.10,0,1,0,0,.2);for(let i=0;i<16;i++)m.tri(s,s+1+(i+1)%16,s+1+i);m.set(MT.SNOW,0xd5e2ea);for(let i=0;i<9;i++){const a=i/9*TP;m.sphere(cos(a)*.165,.012,sin(a)*.165,.045,6)}}};
export const parts=[{zone:'br',world:'m',build:most},{zone:'cen',world:'cen',build:vsadnik},{zone:'cen',world:'cen',build:isaakiy},{zone:'cen',world:'cen',build:zinger},{zone:'cen',world:'cen',build:nevskiy},{zone:'fon',world:'fon',build:fontanka}];
// ─── подсветка: прожекторы по стенам, пишем прямо в карту света (и возвращаем при выключении) ───
const TW=[1,.60,.27],BW=[1,.80,.55],uz=(c,k)=>c.map(v=>v*k),st=ny=>max(0,1-abs(ny)*1.15);
const lom=P=>x=>{let i=0;while(i<P.length-2&&x>P[i+1][0])i++;const[a,b]=[P[i],P[i+1]];return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])},BS=lom([[-900,470],[-650,325],[-420,195],[-190,50],[-30,-78],[350,-370],[790,-690],[1300,-1030],[1880,-1280]]),BN=lom([[-900,120],[-790,55],[-560,-85],[-190,-290],[120,-500],[260,-650],[560,-1260],[900,-1310]]);
const SVETIT={m:[[/^Петропавловка$/,(x,y,z,nx,ny,nz)=>{x-=BX;if(hypot(x-294,z+545)<48)return uz([1,.70,.36],y>42?2.0:(.9+1.3*exp(-max(0,y)/26))*(.35+.65*st(ny)));if(y<5&&z<-300&&x<345)return uz([.84,.86,.66],(1.5-1.05*ss(-8,4.5,y))*st(ny)*(.62+.38*cos((x+z)*.39))+.04);return uz(TW,.45*st(ny)*exp(-max(0,y-2)/9))}],
  [/^южный берег$/,(x,y,z,nx,ny)=>st(ny)>.2?uz([1,.68,.36],(.24+.75*exp(-max(0,y-2)/9))*st(ny)*(.55+.45*max(0,nx))):null],
  [/^Стрелка$/,(x,y,z,nx,ny)=>uz([1,.62,.34],(.6+.95*exp(-max(0,y-1)/12))*(.3+.7*st(ny)))],
  [/^северный берег$|^восток$/,(x,y,z,nx,ny)=>st(ny)>.2?uz(TW,.20*exp(-max(0,y-2)/8)*st(ny)):null]],
 cen:[[/^(всадник|камень)$/,(x,y,z,nx,ny,nz)=>{x-=CX;let k=0;for(const[a,b,c,p]of[[-12,.6,-9,150],[4,.6,-15,130],[13,.6,6,70],[-7,.6,13,55]]){const dx=a-x,dy=b-y,dz=c-z,d=dx*dx+dy*dy+dz*dz,l=sqrt(d);k+=p*max(0,(dx*nx+dy*ny+dz*nz)/l)/(d+30)}return uz(BW,k*(y<4.4?.24:.85))}],
  [/^Казанский$/,(x,y,z,nx,ny)=>uz([1,.76,.48],(.07+.85*exp(-max(0,y-1)/7)+(y>30?.34*exp(-(y-30)/9):0))*(.2+.8*st(ny))*(.62+.38*sin(x*1.9+z*1.3)))],
  [/^(Адмиралтейство|Спас)$/,(x,y,z,nx,ny)=>uz([1,.74,.40],(.22+.5*exp(-max(0,y)/16)+(y>26?.55:0))*(.3+.7*st(ny)))],
  [/^Зингер фасад$/,(x,y,z,nx,ny)=>y>.5?uz([.62,.78,1],(.10+.16*ss(6,20,y))*(.4+.6*st(ny))):null],
  [/^силуэты$/,(x,y,z,nx,ny)=>uz([1,.70,.36],(.35+.5*exp(-max(0,y)/20)+(y>45?.5:0))*(.35+.65*st(ny)))],
  // дворцы вдоль Невы с обеих сторон
  [/^квартал/,(x,y,z,nx,ny,nz)=>{x-=CX;if(st(ny)<.2)return null;const a=z-BS(x),b=BN(x)-z;if(!(a>0&&a<95&&nz-nx*.6<.2||b>0&&b<95&&nz-nx*.6>-.2))return null;return uz([1,.68,.36],(b>0?.12:.05)+(b>0?.46:.22)*exp(-max(0,y-1)/8)).map(v=>v*st(ny))},c=>{const x=(c.b[0]+c.b[3])/2-CX,w=(c.b[3]-c.b[0])/2+95;return c.b[2]<BS(x)+w&&c.b[5]>BN(x)-w}]]};
const {exp}=Math;
// ── откуда бьёт салют, если стоишь тут: p — [x, z], y — лёд, h — высота разрыва, s — во сколько раз больше, az/el — откуда падает отсвет (одно направление на место, чтобы тени не прыгали) ──
const A=180/PI,dir=(h,x,z,y,vx,vz)=>{const dx=x-vx,dz=z-vz;return{az:(h?atan2(dz,dx):atan2(dx,-dz))*A,el:atan2(y,hypot(dx,dz))*A}};
const BR_ICE=[Array.from({length:22},(_,i)=>{const z=-1200+i*82;return[BX+bank(BANK.S,z)+5,z]}),Array.from({length:22},(_,i)=>{const z=-1200+i*82;return[BX+(z<-330?158:z<-260?158+(z+330)/70*130:bank(BANK.N,z)-5),z]})];
const C_ICE=[[[-790,55],[-560,-85],[-190,-290],[120,-500],[215,-600],[300,-840]].map(p=>[CX+p[0],p[1]]),[[-650,325],[-420,195],[-190,50],[-30,-78],[350,-370],[790,-680]].map(p=>[CX+p[0],p[1]])];
const F_ICE=[WEST.slice(0,8).map(p=>[FX+p[0]+.4,p[1]]),EAST.slice(0,8).map(p=>[FX+p[0]-.4,p[1]])];
const MESTA={br:{key:'br',p:[[BX+150,-340],[BX+165,-420],[BX+170,-500],[BX+120,-385]],y:WY,h:[165,265],w:26,k:1,s:1.75,sea:1,ice:BR_ICE,...dir(1,155,-400,175,0,-10)},
 med:{key:'med',p:[[CX+60,-235],[CX+170,-315],[CX+290,-400],[CX+105,-268]],y:CW,h:[125,205],w:18,k:.95,s:1.4,sea:1,ice:C_ICE,...dir(0,130,-290,150,0,0)},
 dvor:{key:'dvor',p:[[CX+850,-1290],[CX+900,-1330],[CX+960,-1400],[CX+800,-1270]],y:CW,h:[200,310],w:30,k:.7,s:2.1,sea:1,...dir(0,870,-1300,200,650,-640)},
 zin:{key:'zin',p:[[CX+1530,-770],[CX+1590,-830],[CX+953,-1458],[CX+1560,-800]],y:0,h:[235,380],w:46,k:.5,s:3,...dir(0,1545,-800,210,1318,66)},
 fon:{key:'fon',p:[[FX-265,-450],[FX-300,-520],[FX-240,-420]],y:FW,h:[120,200],w:16,k:.6,s:1.5,ice:F_ICE,...dir(0,-265,-450,140,0,0)},
 lit:{key:'lit',p:[[LX+620,-6],[LX+690,10],[LX+650,0]],y:0,h:[140,230],w:22,k:.42,s:1.7,...dir(1,650,0,150,0,0)},
 street:{key:'street',p:[[60,-560],[-120,-620],[200,-600]],y:0,h:[150,220],w:30,k:.3,...dir(0,40,-580,190,20,0)}};
const mesto=(z,p)=>z!=='cen'?MESTA[z]??null:p.x-CX>1000?MESTA.zin:p.x-CX>430||p.z<-420?MESTA.dvor:MESTA.med;
const PAR={br:VODA.map((q,i)=>[q[0],q[1],i<4?9:5,.075,WY]),fon:[[FX+POL[0],POL[1],3.2,.07,FW]]};
// ─── люди ───
const lico=(x,z,tx,tz)=>atan2(tx-x,tz-z);
const LYUDI={
 m:[// у ящика с салютом
  {x:BX-42.5,z:-10.05,yaw:1.1,zone:'br',k:'watch',f:0,say:[['Официальный салют, говорят, часа в три. А мой в двенадцать. Кто главнее?',[['Официальный','Ладно. Зато мой ближе.'],['Ваш','Вот! Жена говорит: иди и докажи.'],['Что в ящике?','Шесть залпов, сердечко и хвост на прощание. Сердечко для жены. Фитиль длинный, до самого льда. Поджигайте, а то я волнуюсь.']]],'Инструкцию я прочитал. Там одно слово по-русски: «Удачи».']},
  {x:BX-33.4,z:-10.4,yaw:lico(-33.4,-10.4,150,-400),zone:'br',k:'film',hold:'phone',f:1,say:[['Двадцать минут видео. Никто потом не посмотрит, даже я.',[['Зачем тогда?','Чтобы было. У меня за десять лет все салюты есть. Все в темноте и боком.'],['Покажите','Вот палец. Вот тоже палец. А вот тут очень красиво, но это уже снято на чужой телефон.']]]]},
  {x:BX-60.5,z:-10.5,yaw:lico(-60.5,-10.5,150,-400),zone:'br',k:'drink',hold:'flute',f:0,hat:'ny:ushanka',say:['Каждый год говорю: в следующий раз дома, в тепле, у телевизора. И каждый год вот стою.']},
  {x:BX-61.7,z:-10.35,yaw:lico(-61.7,-10.35,150,-400),zone:'br',k:'watch',f:1,hat:'ny:kolp1',hold:'ny:bengal',say:['Загадала, чтобы он перестал говорить «в следующий раз дома».']}],
 cen:[// у Всадника: традиция
  {x:CX-15.9,z:-22.6,yaw:2.2,zone:'cen',k:'drink',hold:'flute',f:0,b:'bm02',say:[['Мы сегодня расписались. Тридцать первого, представляете? Свободно было!',[['Поздравляю!','Спасибо! Держите, у нас лишний бокал. Свидетель не дошёл.',1],['Почему тридцать первого?','Чтобы годовщину отмечала вся страна. Я всё продумал.'],['Зачем к Петру?','Так положено. Он ни на одной свадьбе не улыбнулся, а все едут.']]]]},
  {x:CX-14.9,z:-23.7,yaw:-1.0,zone:'cen',k:'cheers',hold:'flute',f:1,b:'f15',top:0xf2f0ea,say:[['Туфли в пакете, на мне валенки. Под платьем всё равно не видно.',[['Не холодно?','Мне? Я три года ждала, пока он спросит. Вот тогда было холодно.'],['Горько!','Тут Пётр. При нём неудобно. Ладно, один раз.']]]]},
  {x:CX-24.6,z:-32.6,yaw:-.6,zone:'cen',k:'watch',f:0,say:['Поджигать буду не я. Я в прошлом году поджигал. Брови только к маю вернулись.']},
  // Исаакиевская: Дед Мороз на перерыве
  {x:CX+ELI[0]-4.3,z:ELI[1]+4.4,yaw:-.7,zone:'cen',k:'smoke',hold:'cig',hat:'ny:borodach',f:0,b:'m02',top:0x8c0a12,say:[['Стишки после перерыва. У меня с утра сорок два зайчика и один логист.',[['Настоящий?','Паспорт показать? Там Геннадий. Но борода третий год своя, на резинке.'],['Вот стишок: ёлка, снег','Принято. Коротко и по делу. Не то что вон тот мальчик, он «Евгения Онегина» начал.'],['А подарок?','Вы его сейчас видите. Вон, с куполом.']]]]},
  {x:CX+ELI[0]-6.6,z:ELI[1]+2.6,yaw:1.3,zone:'cen',k:'film',hold:'phone',f:1,hat:'ny:kolp2',say:['Становись так, чтобы и ёлка, и собор, и ты. Не влезаешь ты.']},
  // Невский: ёлка со скидкой
  {...(()=>{const p=[-4.6,17];return{u:p}})(),yaw:2.6,zone:'cen',k:'stand',f:0,elka:1,say:[['Последняя ёлка была. Отдали за сто рублей и извинились.',[['Почему извинились?','А вы обойдите её. Вот. Этой стороной к стене поставим.'],['Успеете нарядить?','В лифте. Девятый этаж, по ярусу на этаж.'],['Красивая','Наконец-то кто-то это сказал. Ей приятно.']]]]},
  {...(()=>({u:[-3.1,16.2]}))(),yaw:-2.2,zone:'cen',k:'talk',f:1,say:['Я говорила: искусственную. Он говорит: у искусственной нет характера. У этой есть.']},
  // Казанский: бумажка с желанием
  {x:CX+KAZ[0]+4.6,z:KAZ[1]+1.6,yaw:-1.9,zone:'cen',k:'drink',hold:'flute',f:1,say:[['Пишешь желание, сжигаешь, сыплешь в шампанское и пьёшь. Всё за двенадцать ударов.',[['И сбывается?','В прошлом году не догорело. Сбылось частично.'],['Это не вредно?','Вредно было позапрошлое желание. А бумажка ничего.'],['Помочь?','Подержите зажигалку. И не читайте! Прочитали? Ну вот, теперь это общее.']]]]},
  {x:CX+KAZ[0]+5.6,z:KAZ[1]+.6,yaw:-1.6,zone:'cen',k:'watch',hold:'ny:bengal',f:0,hat:'ny:kolp0',say:['Я написал коротко, чтобы успеть. «Чтобы успеть» и написал.']}],
 fon:[// рыбак на льду и кормилица уток
  {fs:[.6,13.4],yaw:-2.6,zone:'fon',k:'sit',hold:'ny:udochka',f:0,led:1,b:'m05',hat:'ny:ushanka',say:[['Жена сказала: «Иди куда хочешь». Я и пошёл.',[['Клюёт?','Новый год. Рыба тоже за столом.'],['Лёд держит?','Меня держит. А вы стойте, где стоите. У вас лицо человека, который прыгает с мостов.'],['С наступающим!','Тише. Сейчас куранты. Рыба на звон идёт.']]]]},
  {fs:[11.2,-8.9],yaw:2.9,zone:'fon',k:'rail',f:1,say:[['Хлеб им нельзя. Я им оливье.',[['Оливье можно?','Без горошка. Горошек они откладывают, я проверяла.'],['А холодец?','Холодец вон тому, в зелёной шапке. Он сегодня за старшего.'],['С Новым годом!','И вас! Утки тоже. Слышите, как стараются?']]]]}]};
// кто одет по погоде: пальто и куртки из cast.js
const TEPLO=[['m03','m07','m10','m17'],['f04','f05','f07','f09','f14']];
const URA=['Ура-а-а!','С Новым годом!','Красиво пошла!','Это с нашего двора!','Мам, смотри, сердце!','Снимай, снимай!','А теперь все загадали!','Тише, дайте послушать!','Вот это я понимаю.','Ещё! Ещё!'];
export function play(N){const {G,snd}=N,S=G.salut=new Salut(N,mesto);S.par=z=>N.G.envN?.snow>.4?PAR[z]??[]:[];let sky=null,sky1=null,next=1e9,L={},big=0,cry=0,kryl=[],fit=null,ben=0;
 const show=()=>{N.once('большой');big=S.bolshoy();cry=G.t+4;snd.vol&&S.ura(.05,2.5);next=big+80+random()*60;zriteli()};
 const polnoch=()=>{if(S.here())show();else next=G.t+20};// куранты отбило ядро; в помещении салют подождёт, пока выйдете
 // кто стоит рядом, поворачивается к салюту и достаёт телефон
 const zriteli=()=>{const m=S.here();if(!m)return;let k=0;for(const n of G.npc){if(k>=(N.mob?6:14))break;if(n.zone!==G.zone||n.ny||n.vip||n.trm||n.h2||n.n0||!/^(stand|watch|rail|talk)$/.test(n.k)||hypot(n.x-G.p.x,n.z-G.p.z)>55)continue;const o={k:n.k,k0:n.k0,yaw:n.yaw,hold:n.hold};kryl.push([n,o]);n.yaw=atan2(m.p[0][0]-n.x,m.p[0][1]-n.z);if(!n.hold&&k%3===0){n.k=n.k0='film';n.hold='phone'}k++}};
 const vernut=()=>{for(const[n,o]of kryl)if(G.npc.includes(n))Object.assign(n,o);kryl=[]};
 const NOCH={br:.32,cen:.40,fon:.55};let nk=0;const noch=E=>{const m=NOCH[G.zone],on=m&&!G.inside&&E.snow>.4&&!(E.sun[0]>.1)?1:0;nk=G.snap?on:nk+max(-.04,min(.04,on-nk));if(!(nk>0)||!m)return E;const q=lerp(1,big?m*.8:m,nk),o={...E};for(const n of['h','z','g','ss','sr'])if(Array.isArray(o[n]))o[n]=o[n].map(v=>v*q);return o};
 const svetit=wk=>{const R=N.R();if(!SVETIT[wk]||!R?.WS[wk])return;if(L[wk]?.w===R.WS[wk])return;L[wk]=podsvetka(R,wk,SVETIT[wk])};
 const lyudi=wk=>{for(const q of LYUDI[wk]??[]){const{say,f,b,top,u,fs,led,elka,...o}=q;if(G.npc.some(n=>n.nyq===q))continue;if(u){const p=sgW(...u);o.x=p[0];o.z=p[1]}if(fs){const p=fw(...fs);o.x=p[0];o.z=p[1]}if(led)o.y=FW+.03;const n=N.add({...o,say:say.map(q=>uzel(q)),c:N.randomPerson(N.rnd,true,{f:!!f,b:b??TEPLO[f?1:0][N.rnd()*TEPLO[f?1:0].length|0],...(top?{top}:{})}),role:'ny'});n.nyq=q;n.elka=elka;if(top){n.glasses=0;const v=[...Q.lin(top),.92];for(const k of['q','q0','qc'])if(n[k])n[k]={...n[k],top:v}}}};
 const uzel=q=>Array.isArray(q)?[q[0],q[1].map(([r,a,g])=>[r,a,g?()=>N.give({k:'flute',n:'Шампанское',a:.16}):undefined])]:q;
 // искры бенгальского огня: белая сердцевина и короткие лучи
 const iskry=(p,big)=>{const n=N.mob?7:16;N.spr(p[0],p[1],p[2],.055,[3.2,2.5,1.6]);for(let i=0;i<n;i++){const a=random()*TP,b=random()*2-1,q=sqrt(1-b*b),r=.03+random()*random()*.20;N.spr(p[0]+cos(a)*q*r,p[1]+b*r,p[2]+sin(a)*q*r,.006+random()*.009,[3.4,2.2,1.0])}if(big)N.svet(p[0],p[1]+.05,p[2],[2.6+random()*.4,1.75+random()*.3,.85],4.5)};
 // поджечь ящик: огонёк бежит по фитилю, дальше работает S.yashik
 const FIT={br:[[BX+SAL.br[0],.62,SAL.br[1]],[BX+SAL.br[0]+.1,1.42,-11.45],[BX+SAL.br[0]+.25,.2,-11.72],[BX+SAL.br[0]+3,WY+.4,-14],[BX+SAL.br[0]+20,WY+.1,-40]],med:[[CX+SAL.med[0],.45,SAL.med[1]],[CX-29,.05,-42],[CX-34,.05,-52],[CX-36,1.05,-58],[CX-30,CW+.1,-66]]};
 const zazhech=k=>{fit={k,t:0,A:along(FIT[k])};snd.noise(3.2,{type:'highpass',f:3000,v:.05,a:.05});N.after(3.2,()=>{fit=null;S.yashik();snd.vol&&S.ura(.045,6);cry=G.t+4;big=max(big,G.t+14);N.once('ящик '+k)});N.stopYa=G.t+34};
 return{S,polnoch,show,on(){S.init();sky=G.sky;sky1=dt=>S.env(noch(sky(dt)));G.sky=sky1},off(){vernut();if(G.hand?.id==='bengal')G.take(G.pick??'none',1);S.done();if(G.sky===sky1)G.sky=sky;else S.on=0;for(const k in L)L[k]?.off();L={}},
  enter(wk){svetit(wk);lyudi(wk)},leave(wk){L[wk]?.off();delete L[wk]},
  frame(dt){const t=G.t;if(t>next&&!S.busy&&t>big&&S.here()){if(N.once('большой'))show();else{S.malo();next=t+45+random()*70}}
   if(big&&t>big){big=0;vernut()}
   // «ура» и реплики рядом, пока гремит
   if(t<big&&t>cry){cry=t+4+random()*5;const Z=G.npc.filter(n=>n.zone===G.zone&&!n.vip&&!n.trm&&!n.n0&&hypot(n.x-G.p.x,n.z-G.p.z)<22&&n!==G.tk?.n);if(Z.length&&!G.tk)N.say(Z[random()*Z.length|0],URA[random()*URA.length|0],2.4);if(snd.vol&&random()<.55)S.ura(.02+random()*.03,random())}
   if(G.zone==='fon')for(const[i,[dx,dz]]of[[-1.2,.4],[.3,-.8],[1.6,.7],[2.3,-.3]].entries()){const q=t*.11+i*1.7;N.put(i%2?'ny:utochka':'ny:utka',FX+POL[0]+dx+sin(q)*.7,FW+.035,POL[1]+dz+cos(q*.8)*.5,{yaw:q*1.3+sin(q*2),rx:sin(t*1.7+i)*.03})}
   if(G.zone==='br'){const b=LODKA,m={yaw:b.a,rz:.045};if(hypot(b.x-G.p.x,b.z-G.p.z)<430){N.put('bhull1',b.x,WY-.12,b.z,m);N.put('bdeck',b.x,WY-.12,b.z,m)}}
   for(const n of G.npc){if(!n.ny||n.zone!==G.zone)continue;const d=hypot(n.x-G.p.x,n.z-G.p.z);if(d>70)continue;
    if(n.hold==='ny:bengal'&&n.bones){const h=N.hand(n);iskry([h[0],h[1]+.22,h[2]],d<14)}
    if(n.elka)N.put('ny:elkavsetke',n.x+.42,n.y??0,n.z-.18,{yaw:.4,rz:.07});
    if(n.nyq?.led){const y=FW+.03;N.put('ny:rybyaschik',n.x,y,n.z,{yaw:n.yaw});N.put('ny:lunka',n.x+sin(n.yaw)*.95,y,n.z+cos(n.yaw)*.95)}
    if(n.k==='cheers'&&t-(n.srv??-9)>6+random()*4)n.srv=t}
   if(fit){fit.t+=dt;const p=fit.A.at(fit.A.L*min(1,fit.t/3.2));iskry(p,1)}
   // в руке у вас
   if(G.hand?.id==='bengal'){ben-=dt;const a=G.me;if(a?.bones){const h=N.toWorld(a,HP(a.bones,a.g,1,4.1));iskry([h[0],h[1]+.26,h[2]],1)}if(ben<=0){N.ui.toast('Догорел','Проволоку в урну. Она ещё горячая');G.take(G.pick??'none',1)}}
   S.frame(dt)},
  targets(o){const z=G.zone,p=G.p,q=z==='br'?[BX+SAL.br[0],SAL.br[1]]:z==='cen'&&S.here()?.key==='med'?[CX+SAL.med[0],SAL.med[1]]:null;
   if(q&&!fit&&!(N.stopYa>G.t))N.spot(o,q[0],q[1],2.1,N.stopYa?'Поджечь второй ящик':'Поджечь фитиль',()=>zazhech(z==='br'?'br':'med'),.6);
   if(z==='fon'){const n=G.npc.find(n=>n.nyq?.led),q=fw(.6,10.6);if(n&&G.tk?.n!==n)N.spot(o,q[0],q[1],2.4,'Окликнуть рыбака',()=>{n.ni=(n.ni??-1)+1;N.talk(n,n.nt[n.ni%n.nt.length])},.3)}
  const e=z==='cen'?[[CX+ELI[0]-4.3,ELI[1]+4.4],[CX+KAZ[0]+4.6,KAZ[1]+1.6],[CX-15.9,-22.6]]:z==='br'?[[BX-61.7,-10.35]]:z==='fon'?[fw(11.2,-8.9)]:[];
   if(G.hand?.id!=='bengal')for(const[x,y]of e)N.spot(o,x,y,1.9,'Взять бенгальский огонь',()=>{G.hand={k:'ny:bengal',id:'bengal',n:'Бенгальский огонь'};G.up=0;ben=42;N.ui.hand();const s=document.getElementById('sip');if(s)s.hidden=true;snd.noise(1.2,{type:'highpass',f:4200,v:.05,a:.2})},-.7)}}}
