// Сквер у памятника Маяковскому. Всё расставлено по панорамам улиц и снимкам места на картах, расстояния сняты с панорам засечками.
// Внутри файла свои оси: u — на восток вдоль Некрасова, v — на юг, начало у середины столба памятника.
import {M,rng,hex,mixc,lerp} from './mesh.js';import {A} from './atlas.js';import {tree,wall,windowUnit,drainpipe,farRow} from './city.js';import {car} from './cars.js';
const {PI,sin,cos,max,min,abs,round,hypot}=Math;
export const U0=-17,V0=19.6,SW=.15,PL=.14,CT=.09,LW=.13;// плиты, песок и газон над тротуаром
export const STOLB={w:.76,l:1.24,h:3.55};// брус: .76 м спереди, 1.24 м в глубину
const W=(u,v)=>[U0+u,V0+v];
// песок: главная площадка, проход с улицы, дорожка к детской, детская
const PES=[[-24.8,-7.7,-3.2,6.75],[-30.2,6.75,-17.3,15],[-36.2,20,-30.2,39.6],[-30.2,15,-14.6,39.6]];
// газоны: полоса у ограды, запад, полоса за южными скамейками, пятачок с кустом
const GAZ=[[-18.6,-7.55,-2.75,-4.75],[-36.2,-7.55,-24.9,20],[-17.2,6.9,-4.1,9.85],[-19.6,10.6,-15,15.6]];
const PLT=[-3.1,-6.05,3.7,8.5];
const inR=(q,u,v)=>u>=q[0]&&u<=q[2]&&v>=q[1]&&v<=q[3];
export function skvY(x,z){const u=x-U0,v=z-V0;if(u<-36.6||u>3.8||v<-8||v>40)return SW;if(inR(PLT,u,v))return SW+PL;for(const q of GAZ)if(inR(q,u,v))return SW+LW;for(const q of PES)if(inR(q,u,v))return SW+CT;return SW}
// деревья: u, v, высота
export const DER=[[-3.1,-5.9,9.6],[-10.5,-5.8,10.2],[-15.2,-5.8,9.4],[-25,-5.7,8.6],[-28.7,-5.6,7.4],[-35.2,-5.3,12],[-5.8,8.3,11],[-8.9,8.3,10],[-11.6,8.2,9.6],[-14.5,8.3,10.4],[-34.7,.6,6.6],[-34.8,5.6,6.4],[-34.7,10.4,6.8],[-31.6,14.4,11.4],[-34.6,19,9.6]];
const TOP=[[-33.6,37.2,10.5],[-29.6,37.6,11.5],[-26,37.3,10.8],[-19.4,37.8,11.8],[-12.6,37.6,10.4]];// тополя у красной стены
const LIP=[[7.95,18.6,6.8],[7.9,23.8,6.4],[8,29.4,7],[7.9,35.2,6.6]];// липы в газоне вдоль Маяковского
// скамейки: ряд = [u, v, куда смотрит, сколько лавок]; начало ряда и направление
const LAV=[{u:-4.7,v:-3.95,a:0,n:2,L:6.1},{u:-3.9,v:6.15,a:PI,n:2,L:5.55},{u:-23.15,v:-3.1,a:PI/2+.09,n:3,L:5.35}];
const URN=[[-3.55,-4.35],[-18.2,-3.9],[-3.35,5.35],[-16.4,6.1],[-23.0,-4.1],[-24.6,14.1]];
const AVTO=[[-1.6,11.75,0,0x15171a,1],[-8.3,12.3,PI,0x2c2f33,0],[-11.7,16.6,0,0x1d3550,0],[-12.1,19.3,PI,0x17191c,1],[-11.6,22,0,0x8a8f94,0]];
const BIKES=[-2.2,-1.45,-.7,.5,1.25];
// для игры: столбы и коробки, места на лавках
export const SCIRC=[],SBOX=[],MESTA=[];
{const c=(u,v,r)=>SCIRC.push([...W(u,v),r]),b=(a,q,d,e)=>SBOX.push([U0+a,V0+q,U0+d,V0+e]);
 b(-.72,-.5,.72,.5);for(const[u,v,h]of DER)c(u,v,h>8?.3:.14);for(const[u,v]of TOP)c(u,v,.34);for(const[u,v]of LIP)c(u,v,.14);for(const[u,v]of URN)c(u,v,.36);
 for(const[u,v]of[[2.4,-3.5],[2.9,-1],[2.3,5.4],[1.6,8.0],[-.6,8.05]])c(u,v,.3);
 b(-18.7,-8.15,-2.3,-7.65);b(-36.3,-8.15,-22.4,-7.65);b(-2.75,-7.7,-2.15,-4.6);b(-4.1,6.95,-3.5,9.9);b(-17.2,9.8,-3.5,10.05);b(-2.2,-7.9,-1,-6.2);
 for(const q of LAV)for(let i=0;i<q.n;i++)for(let k=0;k<6;k++){const s=(i+(k+.5)/6)*q.L,d=q.a===0||q.a===PI?[-1,0]:[-sin(q.a-PI/2),cos(q.a-PI/2)],u=q.u+d[0]*s,v=q.v+d[1]*s;c(u,v,.42);if(k===1||k===4||k===2)MESTA.push({x:U0+u,z:V0+v,a:q.a,row:LAV.indexOf(q),i,k})}
 for(const[u,v]of AVTO)b(u-2.3,v-.95,u+2.3,v+.95);b(7.3,15,8.55,50);b(7.6,-3,8.6,2);c(9.2,3.1,.2);
 b(-19.2,22.6,-13.6,25.2);b(-27.6,17.4,-23.2,20.4);c(-20.6,19.4,.6);b(-31.8,26,-28.2,28.4);c(-17.3,13,1.1)}
// камень: набор близких оттенков
const gran=(R,c,d=.07)=>{const k=1-d+R()*d*2;return hex(c).map((v,i)=>min(1,v*k*(1+(R()-.5)*.025)))};
const STN=0xb9a89d,STN2=0xa99d94;
function zemlya(m,R){m.begin('сквер земля','street');const Y=SW;
 // плитка тротуара и стоянки
 m.set(M.PAVER,0x9d9992);for(const[a,b,c,d]of[[-36.3,-8.5,4.9,14.02],[-36.3,14.02,-6.9,27],[-38.4,27,-12.9,40.2]])m.quad([a,Y,d],[c-a,0,0],[0,0,b-d],1.1);
 // песок
 m.set(M.ASPHALT,[1,.80,.665]);for(const[a,b,c,d]of PES)m.quad([a,Y+CT,d],[c-a,0,0],[0,0,b-d],.8);
 const K=(u0,v0,u1,v1,h,w=.16,y=Y)=>{const L=hypot(u1-u0,v1-v0),n=max(1,round(L/1.35));m.push().T(u0,y,v0).RY(-Math.atan2(v1-v0,u1-u0));for(let i=0;i<n;i++){m.set(M.STONE,gran(R,STN2));m.box(i*L/n+.004,-.05,-w/2,(i+1)*L/n-.004,h+(R()-.5)*.008,w/2,'xXYzZ',1.4)}m.pop()};
 // бортик песка у плит, борта газонов и дорожек
 K(-3.18,-4.7,-3.18,6.8,.155,.2);K(-18.6,-4.72,-2.8,-4.72,.20);K(-24.85,-7.6,-24.85,20,.17);K(-18.65,-7.6,-18.65,-4.7,.18);K(-17.25,6.86,-4.1,6.86,.18);K(-17.25,6.9,-17.25,15.6,.18);K(-19.6,15.65,-14.6,15.65,.18);K(-14.6,15.6,-14.6,40,.18);K(-14.98,9.9,-14.98,15.6,.2);K(-36.2,20.02,-24.9,20.02,.16);
 // газоны
 for(const[a,b,c,d]of GAZ){m.set(M.GRASS,0x74844b);m.quad([a,Y+LW,d],[c-a,0,0],[0,0,b-d],.8)}m.set(M.GRASS,0x74844b);m.quad([-36.2,Y+CT+.03,39.7],[21.6,0,0],[0,0,-3.6],1.2);m.quad([7.1,Y+.05,49.4],[1.5,0,0],[0,0,-34.2],1.1);K(7.05,15.2,7.05,49.4,.1,.12);
 const T=(a,b,c,d,n,y)=>{for(let i=0;i<n;i++){const s=.34+R()*.34,q=R()*3.14,x=lerp(a+.2,c-.2,R()),z=lerp(b+.2,d-.2,R());if(DER.some(t=>hypot(t[0]-x,t[1]-z)<.7+R()*.8))continue;const g=.92+R()*.16;m.set(M.LEAF,[.50*g,.58*g,.40*g],R());m.spray([x,y-.02,z],[(R()-.5)*.1,s*(R()<.12?.55:.36),(R()-.5)*.1],[cos(q)*s,0,sin(q)*s],R()<.88?4:5)}};
 GAZ.forEach(([a,b,c,d],i)=>T(a,b,c,d,round((c-a)*(d-b)*(i===1?4.2:5.5)),Y+LW));T(-36,36.3,-14.8,39.4,170,Y+CT+.03);T(7.2,15.4,8.5,49,150,Y+.05);m.end()}
function plity(m,R){m.begin('сквер плиты','street');const[a,b,c,d]=PLT,Y=SW+PL;m.set(M.STONE,0x5d5450);m.quad([a,Y-.012,d],[c-a,0,0],[0,0,b-d],1);
 let v=b;while(v<d-.05){let h=.62+R()*.5;if(d-v-h<.5)h=d-v;let u=a;while(u<c-.05){let w=.9+R()*1.15;if(c-u-w<.6)w=c-u;const g=.006+R()*.007,t=(R()-.5)*.012,e=(R()-.5)*.012,y=(R()-.5)*.008;m.push().T(u+w/2,Y+y,v+h/2).RX(e/h*2).RZ(t/w*2);m.set(M.STONE,gran(R,0xb7a398,.10));m.rbox(-w/2+g,-.17,-h/2+g,w/2-g,0,h/2-g,.008,.55);m.pop();u+=w}v+=h}
 // каменные полусферы
 for(const[u,w]of[[2.4,-3.5],[2.9,-1],[2.3,5.4],[1.6,8.0],[-.6,8.05]]){m.push().T(u,Y-.01,w).RY(R()*6);m.set(M.CONCRETE,gran(R,0xb8ae9c));m.lathe([[.30,0],[.318,.05],[.30,.13],[.24,.21],[.14,.265],[0,.285]],16);m.pop()}m.end()}
// столб: один брус гранита прямо на плитах
function stolb(m,R){m.begin('памятник','street');const w=STOLB.w/2,l=STOLB.l/2,Y=SW+PL-.03;m.push().T(0,Y,0);m.set(M.STONE,0xbfaaa2);m.rbox(-l,0,-w,l,STOLB.h+.03,w,.012,.24);
 // имя высечено на северной грани, у левого края
 m.set(M.INK,0x5a4842,63.5/255);m.push().T(0,0,-w-.004).RY(PI);m.pic([-l+.02,STOLB.h-.78,0],[.66,0,0],[0,.30,0],(r=>[lerp(r[0],r[2],.012),lerp(r[1],r[3],.03),lerp(r[2],r[0],.012),lerp(r[3],r[1],.03)])(A.memorial.r),.3);m.pop();
 // горшок с цветами и две гвоздики
 m.set(M.SMOOTH,0x2f2a29);m.push().T(-.1,.03,w+.22);m.lathe([[.09,0],[.125,.2],[.135,.2],[.135,.23],[.1,.23]],12);for(let i=0;i<26;i++){const q=R()*6.28,r=R()*.13,s=.05+R()*.05;m.set(M.LEAF,i%3?[.26,.34,.17]:[.66,.12,.13],R());m.push().T(cos(q)*r,.24+R()*.1,sin(q)*r).RY(q).RX(-.7);m.quad([-s,-s,0],[2*s,0,0],[0,2*s,0],9,[0,0]);m.pop()}m.pop();
 for(const[k,q]of[[.0,.5],[.1,.9]]){m.push().T(l+.24+k,.045,-.16+k).RY(q);m.set(M.SMOOTH,0x3f5a2e);m.tube([[0,0,0],[.22,.012,0],[.46,0,.02]],.004,3);m.set(M.SMOOTH,0xa3121a);m.sphere(-.03,.012,0,.03,7,.022);m.pop()}m.pop();m.end()}
// гранитная стенка и чугунная ограда на ней
const zav=(x,y,r,s,n=6)=>{const P=[];for(let i=0;i<=n;i++){const a=-PI/2+s*(i/n)*PI*1.55,q=r*(1-.30*i/n);P.push([x+cos(a)*q,y+sin(a)*q,0])}return P};
function reshetka(m,x0,x1){const L=x1-x0,n=round(L/.262),p=L/n;m.set(M.METAL,0x25282a);
 m.box(x0,.055,-.014,x1,.085,.014,'xXyYzZ',2.6);m.box(x0,.735,-.015,x1,.765,.015,'xXyYzZ',2.6);
 for(let i=0;i<=n;i++){const x=x0+i*p,big=i%2===0,h=big?1.05:.95;m.tube([[x,.06,0],[x,h-.13,0]],.0095,4);
  // лилия
  const y=h-.15;m.tube([[x,y,0],[x,y+.055,0],[x,y+.10,0],[x,y+.17,0]],t=>[.010,.026,.021,.001][round(t*3)],4);for(const s of[-1,1])m.tube([[x+s*.006,y-.005,0],[x+s*.034,y+.05,0],[x+s*.058,y+.035,0]],.0075,3);
  m.tube([[x-.016,.43,0],[x+.016,.43,0]],.016,3);
  if(i<n){const q=x+p/2;for(const s of[-1,1]){m.tube([[q+s*.02,.735,0],[q+s*.045,.42,0],[x+(s>0?p:0)-s*.012,.09,0]],.0085,3);m.tube(zav(q+s*.062,.80+.045,.047,s),.0075,3);m.tube(zav(q+s*.062,.735-.05,.047,s).map(a=>[a[0],2*(.735-.05)-a[1],0]),.0075,3)}m.tube(zav(q-.004,.085+.042,.042,1).concat(),.007,3);m.tube(zav(q+.004,.085+.042,.042,-1),.007,3)}}
 // стойки с шишками
 const k=round(L/2.62);for(let i=0;i<=k;i++){const x=x0+i*L/k,e=i===0||i===k;m.push().T(x,0,0);e?m.lathe([[.034,-.02],[.034,.8],[.05,.83],[.036,.87],[.052,.93],[.046,.98],[.03,1.0],[.05,1.05],[.03,1.1],[0,1.11]],8):m.lathe([[.016,-.02],[.016,.92]],6);m.pop()}}
function ograda(m,R){m.begin('сквер ограда','street');const Y=SW,H=.5;const st=(u0,v0,u1,v1,h,w)=>{const L=hypot(u1-u0,v1-v0),n=max(1,round(L/2.3));m.push().T(u0,Y,v0).RY(-Math.atan2(v1-v0,u1-u0));for(let i=0;i<n;i++){m.set(M.STONE,gran(R,STN,.06));m.rbox(i*L/n+.004,-.04,-w/2,(i+1)*L/n-.004,h,w/2,.014,.6)}m.pop()};
 st(-18.7,-7.9,-2.75,-7.9,H,.46);st(-36.3,-7.9,-22.4,-7.9,H,.46);st(-2.45,-8.13,-2.45,-4.6,.6,.62);// у входа стенка заворачивает
 st(-3.8,6.95,-3.8,10.05,.52,.62);st(-17.2,9.93,-4.1,9.93,.34,.24);
 for(const[a,b]of[[-18.6,-2.95],[-36.2,-22.5]]){m.push().T(0,Y+H,-7.9);reshetka(m,a,b);m.pop()}
 m.end()}
// лавки: гранитные тумбы, между ними доски
function lavki(m,R){m.begin('сквер скамейки','street');const Y=SW+CT;for(const q of LAV){m.push().T(q.u,Y,q.v).RY(q.a===PI?PI:q.a);const s=q.a===PI?1:-1;// ряд идёт на запад (или на юг)
  const X=t=>s*t,bx=(t0,t1,y,h,d)=>{const a=min(X(t0),X(t1)),b=max(X(t0),X(t1));m.set(M.STONE,gran(R,STN,.06));m.rbox(a,y,-d/2,b,h,d/2,.03,.4)};
  for(let i=0;i<=q.n;i++)bx(i*q.L-.22,i*q.L+.22,-.03,.53,.66);
  for(let i=0;i<q.n;i++){for(const k of[1/3,2/3])bx((i+k)*q.L-.19,(i+k)*q.L+.19,-.03,.375,.5);
   for(let j=0;j<5;j++){const z=-.22+j*.11,a=min(X(i*q.L+.215),X((i+1)*q.L-.215)),b=max(X(i*q.L+.215),X((i+1)*q.L-.215)),c=.92+R()*.16;m.set(M.WOOD,hex(0x7b4a34).map(v=>v*c));m.rbox(a,.385+(R()-.5)*.004,z-.046,b,.43,z+.046,.008,.7)}}
  m.pop()}
 // белёные бетонные урны в два яруса
 for(const[u,v]of URN){m.push().T(u,skvY(U0+u,V0+v),v).RY((R()-.5)*.25);m.set(M.CONCRETE,gran(R,0xdcd8cc,.04));const w=.32;m.rbox(-w,-.03,-w,w,.35,w,.025,.3);m.set(M.CONCRETE,0x8d8a80);m.rbox(-w+.03,.34,-w+.03,w-.03,.385,w-.03,.005,.5);m.set(M.CONCRETE,gran(R,0xe2ded2,.04));for(const[a,b,c,d]of[[-w,-w,w,-w+.07],[-w,w-.07,w,w],[-w,-w+.07,-w+.07,w-.07],[w-.07,-w+.07,w,w-.07]])m.rbox(a,.38,b,c,.6,d,.018,.4);
  m.set(M.SMOOTH,0x2a2826);m.quad([-w+.06,.44,w-.06],[2*w-.12,0,0],[0,0,-2*w+.12],9);for(let i=0;i<5;i++){m.set(M.SMOOTH,[0xd9d6cf,0x8a5a3a,0xc23a2c,0xe9e6df,0x3b6b4a][i]);m.push().T((R()-.5)*.3,.48+R()*.04,(R()-.5)*.3).RY(R()*6).RZ(1.2+R()*.6);i%2?m.lathe([[.03,-.08],[.042,.07],[0,.07]],8):m.sphere(0,0,0,.06,6);m.pop()}m.pop()}
 m.end()}
function topol(m,R,x,z,h){m.push().T(x,0,z);m.set(M.WOOD,0x8d8272,.5);m.tube([[0,-.05,0],[.03,h*.3,.02],[0,h*.8,0]],t=>.24-.2*t,8);const E=[];for(let i=0;i<30;i++){const t=.16+.8*i/30,a=i*2.4+R(),r=(.35+1.15*Math.pow(sin(PI*min(1,t*1.05)),.7))*(.6+R()*.4),b=[0,h*(t-.10),0],e=[cos(a)*r*.75,h*(t+.05),sin(a)*r*.75];E.push([e,b])}m.crown(R,E,[0,h*.55,0],{n:6,s:1.15,rx:1.5,ry:h*.5,g:.50,c:[.96,1.04,.86]});m.pop()}
function kust(m,R,x,z,r){m.push().T(x,.1,z);const E=[];for(let i=0;i<13;i++){const a=i*2.4,t=(i+.5)/13;E.push([[cos(a)*r*(1.05-t*.7),r*(.35+1.05*t),sin(a)*r*(1.05-t*.7)],[0,.1,0]]);if(i<6){m.set(M.WOOD,0x7d7264,.5);m.tube([[cos(a)*.1,0,sin(a)*.1],[cos(a)*r*.6,r*.7,sin(a)*r*.6]],.022,4)}}m.crown(R,E,[0,r*.8,0],{n:7,s:.85,rx:r,ry:r,g:.47});m.pop()}
// липы, которые стригут каждую весну: толстый тёмный ствол, узловатые сучья, от узлов — пучки молодых веток
export function lipa(m,R,h){const k=.62+h*.038,H=h*(.26+R()*.05),q=R()*6.28,sx=cos(q)*.14,sz=sin(q)*.14,kr=()=>m.set(M.WOOD,0x6e655b,.5);kr();const T=[sx,H,sz];m.tube([[0,-.08,0],[0,.10,0],[sx*.2,H*.35,sz*.2],[sx*.7,H*.72,sz*.7],T,[sx*1.1,H+.34*k,sz*1.1]],t=>(.235-.075*t+.13*Math.pow(1-t,14)-(t>.9?(t-.9)*.7:0))*k,12);const ends=[],n=6;
 for(let i=0;i<=n;i++){const top=i===n,a=q+i/n*6.28+(R()-.5)*.5,o=top?.03:.13+R()*.06,s=.74+R()*.24,b=[sx*s,H*(top?1.05:s),sz*s],e=[T[0]+cos(a)*o*h,top?h*.66:h*(.46+R()*.14),T[2]+sin(a)*o*h],c=[lerp(b[0],e[0],.55)+(R()-.5)*.15,lerp(b[1],e[1],.36),lerp(b[2],e[2],.55)+(R()-.5)*.15],w=(top?.12:.088+R()*.02)*k;kr();m.tube([b,c,[lerp(c[0],e[0],.6)+(R()-.5)*.1,lerp(c[1],e[1],.62),lerp(c[2],e[2],.6)+(R()-.5)*.1],e],t=>w*(1-.42*t),7);m.sphere(e[0],e[1],e[2],w*.86,7,w*.8);
  for(let j=0;j<5;j++){const f=j<3?1:.45+R()*.4,p=f===1?e:[lerp(c[0],e[0],f),lerp(c[1],e[1],f),lerp(c[2],e[2],f)],d=a+(R()-.5)*2.6,l=h*(.12+R()*.10),z=[p[0]+cos(d)*l*(.35+R()*.45),p[1]+l*(.75+R()*.55),p[2]+sin(d)*l*(.35+R()*.45)],y=[lerp(p[0],z[0],.6),lerp(p[1],z[1],.42),lerp(p[2],z[2],.6)];kr();m.tube([p,y,z],t=>(.026-.019*t)*k,4);ends.push([z,y])}}
 m.crown(R,ends,[T[0],h*.68,T[2]],{n:6,s:h*.155,rx:h*.30,ry:h*.30,g:.41+R()*.05,c:[.93,1,.86]})}
function derevya(m){m.begin('сквер деревья','street');DER.forEach(([u,v,h],i)=>{const R=rng(500+i);m.push().T(u,SW+.05,v);if(h>8)lipa(m,R,h);else tree(m,R,0,0,h);m.pop()});
 LIP.forEach(([u,v,h],i)=>{m.push().T(0,SW,0);tree(m,rng(540+i),u,v,h);m.pop()});m.end();
 m.begin('сквер тополя','street');TOP.forEach(([u,v,h],i)=>topol(m,rng(560+i),u,v,h));kust(m,rng(577),-17.3,13,1.5);kust(m,rng(578),-34.2,27,1.3);m.end()}
// дом с глухим торцом (Маяковского, у сквера): северная стена, задний скат и двор
function torec(m,R){m.begin('брандмауэр','street');const w=11.8,e=11.56,rg=14.16;const wl=(c,f=0,d=2)=>m.set(M.WALL,c,(f+16*d+64.5)/255),C=0xba6246,C2=0xa0503f;
 m.push().T(4.92,0,13.97).RY(PI);// x — от угла Маяковского на запад, z — к памятнику
 const O=[{x0:1.25,x1:2.4,y0:4.5,y1:6.55},{x0:1.25,x1:2.4,y0:8.3,y1:10.05},{x0:6.05,x1:7.2,y0:-1,y1:2.75}];
 wl(C2,0,2);wall(m,0,w,0,3.3,O,0,.8);wl(C,0,2);wall(m,0,w,3.3,e,O,0,.9);
 // треугольник под крышей
 {const n=12,s=m.n,f=x=>rg-(rg-e)*abs(x-w/2)/(w/2);for(let j=0;j<=3;j++)for(let i=0;i<=n;i++){const x=w*i/n;m.v(x,lerp(e,f(x),j/3),0,0,0,1,x,lerp(e,f(x),j/3))}for(let j=0;j<3;j++)for(let i=0;i<n;i++){const k=s+j*(n+1)+i;m.tri(k,k+1,k+n+2);m.tri(k,k+n+2,k+n+1)}}
 // скаты: фартук из жести по краю, труба, стенка сзади
 m.set(M.TIN,0xaeb4b6);const L=hypot(w/2+.35,rg-e+.15),a=Math.atan2(rg-e+.15,w/2+.35);for(const s of[-1,1]){m.push().T(w/2,rg+.12,0).RZ(-s*a);const x0=s>0?0:-L,x1=s>0?L:0;m.box(x0,-.10,-.3,x1,.02,.12,'xXyYzZ',2);m.pop()}
 m.set(M.TIN,0x7d8688);{const s=m.n,D=20.6;for(let j=0;j<=6;j++)for(let i=0;i<=3;i++){const t=i/3;m.v(lerp(w/2-.35,w+.5,t),lerp(rg+.08,e-.2,t),-D*j/6,(rg-e),w/2,0,t*L,D*j/6)}for(let j=0;j<6;j++)for(let i=0;i<3;i++){const k=s+j*4+i;m.tri(k,k+1,k+5);m.tri(k,k+5,k+4)}}
 // веер под коньком
 {const cx=w/2,y=11.32,r=1.12;m.set(M.GLOSS,0x222a30);m.push().T(0,0,.012);const s=m.n;m.v(cx,y,0,0,0,1,0,0);for(let i=0;i<=16;i++){const q=PI*i/16;m.v(cx+cos(q)*r,y+sin(q)*r,0,0,0,1,cos(q),sin(q))}for(let i=0;i<16;i++)m.tri(s,s+1+i,s+2+i);m.set(M.SMOOTH,0x5a3a30);for(let i=1;i<8;i++){const q=PI*i/8;m.tube([[cx,y+.02,.01],[cx+cos(q)*r,y+sin(q)*r,.01]],.018,4)}const P=[];for(let i=0;i<=18;i++){const q=PI*i/18;P.push([cx+cos(q)*r,y+sin(q)*r,.02])}m.tube(P,.045,6);m.box(cx-r-.05,y-.05,-.02,cx+r+.05,y+.03,.06,'xXyYZ',2);m.pop()}
 for(const o of O.slice(0,2))windowUnit(m,R,o,{frame:0x7a4a33,wall:C,trim:C},{ped:'none'});
 // дверь с косым козырьком
 {const o=O[2];wl(0x8a4436);m.quad([o.x0,0,0],[0,0,-.3],[0,o.y1,0],1);m.quad([o.x1,0,-.3],[0,0,.3],[0,o.y1,0],1);m.quad([o.x0,o.y1,0],[0,0,-.3],[o.x1-o.x0,0,0],1);m.set(M.METAL,0x5d2a22);m.box(o.x0,0,-.3,o.x1,o.y1,-.26,'Z',.7);for(const y of[.35,1.55])m.box(o.x0+.12,y,-.26,o.x1-.12,y+1.0,-.245,'xXyYZ',2);m.set(M.CHROME,0xb9bdc0);m.tube([[o.x0+.12,1.05,-.25],[o.x0+.12,1.05,-.19],[o.x0+.24,1.05,-.19]],.012,5);
  m.set(M.TIN,0xc3c8c9);m.push().T(0,3.85,0).RX(.62);m.box(o.x0-.45,-.02,0,o.x1+.45,.02,1.15,'xXyYzZ',2);m.pop();m.set(M.METAL,0x8d9294);for(const x of[o.x0-.4,o.x1+.4])m.tube([[x,3.1,.0],[x,3.22,.9]],.018,5)}
 // газовая труба, шкафчик, провода и заплатки
 m.set(M.METAL,0xa7564a);m.tube([[0,3.36,.05],[2.9,3.36,.05],[2.95,3.2,.05],[w,3.2,.05]],.035,6);m.set(M.METAL,0x8f9b94);m.tube([[.9,.2,.13],[.9,2.95,.13],[1.0,3.03,.13],[5.6,3.03,.13],[5.7,2.95,.13],[5.7,.9,.13]],.032,7);for(const x of[1.6,3.2,4.8])m.box(x-.02,2.97,0,x+.02,3.09,.13,'xXyY',9);
 m.set(M.METAL,0x8a7f72);m.rbox(1.15,.12,.02,1.95,1.55,.38,.02,.6);m.set(M.METAL,0x6f665c);m.box(1.54,.16,.38,1.56,1.5,.387,'xXZ',9);m.set(M.VINYL??M.SMOOTH,0x141414);m.push().T(.68,0,.3);m.sphere(0,.26,0,.25,8,.28);m.sphere(.04,.55,0,.07,6);m.pop();
 m.set(M.WIRE,0x15171a,.012/.05);m.tube([[2.4,10.4,.03],[6.8,9.0,.03],[9.4,8.9,.03],[w,9.6,.03]],.010,3);m.tube([[.2,7.4,.03],[1.1,7.35,.03],[2.6,7.2,.03],[2.65,3.4,.03]],.010,3);
 // дальняя стена и двор за домом
 m.push().T(w,0,0).RY(PI/2);wl(0xc98f78,0,2);const B=[];for(let f=0;f<3;f++)for(let j=0;j<4;j++)B.push({x0:1.4+j*3+.0,x1:2.5+j*3,y0:1.5+f*3.4,y1:3.2+f*3.4});wall(m,0,20,0,e-.2,B,0,1.6);for(const o of B)windowUnit(m,R,o,{frame:0xd8d2c4,wall:0xc98f78,trim:0xc98f78},{ped:'none'});drainpipe(m,.4,e-.2);m.pop();
 m.pop();
 // светлая пристройка в глубине
 m.push().T(-6.9,0,26.8).RY(PI);wl(0xd9bfae,0,2);const D=[{x0:2.6,x1:3.6,y0:-1,y1:2.3},{x0:4.3,x1:5,y0:1.9,y1:2.5}];wall(m,0,6,0,6.8,D,0,1);m.set(M.METAL,0x7a3228);m.box(2.6,0,-.2,3.6,2.3,-.15,'Z',1);m.set(M.GLOSS,0x1d2226);m.box(4.3,1.9,-.15,5,2.5,-.12,'Z',1);m.push().T(6,0,0).RY(PI/2);wl(0xd2b8a6,0,2);m.quad([0,0,0],[23,0,0],[0,6.8,0],2.4);m.pop();m.set(M.TIN,0x8b9294);m.box(-.1,6.8,-23,6.2,6.95,.2,'xXYzZ',4);m.pop();m.end()}
function dvor(m,R){m.begin('сквер двор','street');const wl=(c,f=0,d=1)=>m.set(M.WALL,c,(f+16*d+64.5)/255);
 // красная стена в глубине
 wl(0xb23f2f,0,1);m.quad([-38.6,0,39.9],[25.7,0,0],[0,2.45,0],1.4);m.set(M.TIN,0x8d9294);m.box(-38.6,2.45,39.85,-12.9,2.5,40.15,'YzZ',4);
 // колючая спираль и зелёная сетка над ней
 m.set(M.METAL,0x4a6a58);for(let x=-38.5;x<-13;x+=2.55)m.tube([[x,2.4,40.05],[x,4.1,40.05]],.022,4);for(const y of[2.9,3.5,4.1])m.tube([[-38.5,y,40.05],[-13,y,40.05]],.008,3);
 // серый забор от угла дома 11, с синими створками и росписью
 const P=[[-36.3,7.95],[-36.9,16],[-38.4,40]];for(let i=0;i<2;i++){const[a,b]=P[i],[c,d]=P[i+1],L=hypot(c-a,d-b);m.push().T(c,0,d).RY(Math.atan2(d-b,-(c-a))-0);m.pop();const n=round(L/2);for(let j=0;j<n;j++){const p=[lerp(a,c,j/n),lerp(b,d,j/n)],q=[lerp(a,c,(j+1)/n),lerp(b,d,(j+1)/n)];m.set(M.METAL,i===0&&j>1?0x3a72b4:mixc(hex(0x9a9da6),[.5,.5,.55],R()*.12));m.quad([q[0],0,q[1]],[p[0]-q[0],0,p[1]-q[1]],[0,2.35,0],1.2);m.set(M.METAL,0x7f828a);m.box(p[0]-.05,0,p[1]-.05,p[0]+.05,2.4,p[1]+.05,'xXYzZ',3)}}
 // бытовка: серые панели, синие полосы, белая дверь настежь
 m.push().T(-16.4,SW,23.9);m.set(M.METAL,0x4b5058);m.rbox(-2.7,.0,-1.2,2.7,2.35,1.2,.02,.9);m.set(M.METAL,0x3b3f46);m.box(-2.74,2.35,-1.24,2.74,2.5,1.24,'xXYzZ',2);m.set(M.METAL,0x2450a8);for(const[a,b]of[[-2.4,-.9],[.9,2.4]])m.box(a,1.72,-1.23,b,2.02,-1.19,'xXyYz',3);m.box(-.8,2.0,-1.36,.8,2.62,-1.18,'xXyYz',3);m.set(M.SMOOTH,0xdfe2e2);m.box(-.62,.05,-1.225,.4,2.0,-1.2,'z',3);m.set(M.GLOSS,0x15181b);m.box(-.55,.06,-1.24,.0,1.95,-1.22,'z',3);m.push().T(-.62,0,-1.22).RY(1.95);m.set(M.SMOOTH,0xe8eaea);m.box(0,.05,-.03,.9,2.0,.03,'xXyYzZ',2);m.pop();for(let x=-2.7;x<=2.7;x+=1.08){m.set(M.METAL,0x353940);m.box(x-.012,.05,-1.21,x+.012,2.3,-1.2,'z',3)}m.pop();
 detskaya(m,R);
 // велопрокат у кромки и чугунный фонарь
 m.end()}
function detskaya(m,R){// паровозик с горкой
 m.push().T(-25.4,SW+CT,18.9);const bar=(a,b,r,c,s=6)=>{m.set(M.SMOOTH,c);m.tube([a,b],r,s)},RED=0xc4342a,YL=0xe9b52d,GR=0x3f7d47,WD=0xc79a62;
 m.set(M.WOOD,WD);for(const[x,z]of[[-1.9,-.6],[-1.9,.6],[-.6,-.6],[-.6,.6],[.7,-.6],[.7,.6]])m.rbox(x-.05,0,z-.05,x+.05,x<-.5?1.35:1.1,z+.05,.01,.6);m.box(-1.95,.55,-.65,.75,.61,.65,'xXyYzZ',.8);
 m.set(M.SMOOTH,YL);for(let i=0;i<4;i++){m.push().T(-1.65+i*.42,.3,-.66).RX(PI/2);m.lathe([[0,-.03],[.19,-.03],[.19,.03],[0,.03]],14);m.pop()}m.push().T(1.1,.42,-.66).RX(PI/2);m.lathe([[0,-.03],[.36,-.03],[.36,.03],[0,.03]],16);m.pop();
 m.set(M.SMOOTH,RED);m.box(-1.95,.6,-.66,-.6,1.25,-.62,'xXyYzZ',1);m.box(-1.95,.6,.62,-.6,1.25,.66,'xXyYzZ',1);for(const z of[-.62,.62]){const P=[];for(let i=0;i<=12;i++){const a=PI*i/12;P.push([1.1+cos(a)*.62,1.35+sin(a)*.75,z])}m.tube([[1.72,.1,z],...P,[.48,.1,z]],.075,7)}
 for(let i=0;i<9;i++){const a=PI*(i+.5)/9;m.set(M.SMOOTH,i%3===1?RED:YL);m.push().T(1.1+cos(a)*.66,1.35+sin(a)*.79,0).RZ(a-PI/2);m.box(-.11,-.015,-.66,.11,.015,.66,'xXyYzZ',2);m.pop()}
 m.set(M.SMOOTH,GR);m.box(.5,.6,-.6,1.7,.64,.6,'xXyYzZ',2);m.box(-1.95,1.25,-.66,-.6,1.33,-.6,'xXyYzZ',2);m.push().T(-1.1,1.25,0);m.set(M.SMOOTH,RED);m.lathe([[.14,0],[.12,.35],[.2,.42],[.22,.5],[0,.5]],12);m.pop();
 m.push().T(1.1,1.95,-.72).RX(PI/2);m.set(M.SMOOTH,YL);m.lathe([[0,-.03],[.17,-.03],[.17,.03],[0,.03]],14);m.pop();
 m.set(M.SMOOTH,0xd8662a);m.push().T(-1.95,.6,0).RZ(.42);m.box(-1.55,-.03,-.28,0,.0,.28,'xXyYzZ',.6);for(const z of[-.3,.3])m.box(-1.55,-.03,z-.02,0,.16,z+.02,'xXyYzZ',.8);m.pop();for(let i=0;i<4;i++)bar([1.75+i*.22,.52-i*.13,-.45],[1.75+i*.22,.52-i*.13,.45],.03,WD);m.pop();
 // качели
 m.push().T(-30,SW+CT,27.2);const G2=0x8fb6a4;for(const x of[-1.7,1.7])for(const z of[-1,1])bar([x,0,z],[x,2.25,0],.035,G2);bar([-1.75,2.25,0],[1.75,2.25,0],.04,G2);for(const x of[-.85,.85]){m.set(M.METAL,0x8f9396);for(const s of[-.22,.22])m.tube([[x+s,2.22,0],[x+s,.5,0]],.007,3);m.set(M.SMOOTH,0x202224);m.rbox(x-.25,.46,-.1,x+.25,.5,.1,.012,.6)}m.pop();
 // качалка на пружине и доска с объявлением
 m.push().T(-20.6,SW+CT,19.4);m.set(M.METAL,0x2f6d48);for(const s of[-1,1])m.rbox(s*.62-.05,.32,-.3,s*.62+.05,.82,.3,.04,.5);m.set(M.SMOOTH,0xd8d5cb);m.rbox(-.6,.38,-.28,.6,.44,.28,.02,.6);m.set(M.SMOOTH,RED);m.rbox(-.6,.44,-.05,.6,.62,.05,.02,.6);{const P=[];for(let i=0;i<=40;i++)P.push([cos(i*.8)*.1,.36*i/40,sin(i*.8)*.1]);m.set(M.METAL,0x2b2d2f);m.tube(P,.014,4)}m.pop()}
// вдоль Маяковского: велопрокат, фонарь, низкая оградка газона; у входа синий бак
function kromka(m,R,bike){m.begin('сквер кромка','street');m.push().T(0,SW,0);m.set(M.METAL,0x4a4f52);m.tube([[8.05,0,-3],[8.05,.78,-3],[8.05,.82,-2.95],[8.05,.82,1.95],[8.05,.78,2],[8.05,0,2]],.028,7);for(const v of BIKES){m.push().T(8.1+(R()-.5)*.1,0,v).RY((R()-.5)*.3+(v>0?.0:.12)).RX((R()-.5)*.12);bike(m,0x9ccf2e);m.set(M.SMOOTH,0x1b1d1e);m.rbox(-.72,.36,-.07,-.36,.66,.07,.03,.4);m.pop()}
 // фонарь: тумба, ствол, две консоли
 m.push().T(9.2,0,3.1);m.set(M.METAL,0x14171a);m.lathe([[.30,0],[.30,.12],[.25,.16],[.25,.8],[.29,.84],[.29,.9],[.2,.98],[.165,1.15],[.19,1.3],[.13,1.42],[.105,1.6],[.095,3.1],[.13,3.16],[.09,3.24],[.075,5.9],[.11,5.98],[.07,6.06],[.055,7.3],[.1,7.38],[.05,7.46],[.02,7.8],[0,7.85]],14);for(let i=0;i<8;i++){const a=i*PI/4;m.tube([[cos(a)*.255,.2,sin(a)*.255],[cos(a)*.255,.76,sin(a)*.255]],.018,4)}
 for(const[s,y,k]of[[1,6.7,1],[-1,6.7,1],[1,5.7,.55],[-1,5.7,.55]]){const r=.95*k+.1;m.set(M.METAL,0x14171a);m.tube([[0,y-.35,0],[s*r*.35,y-.05,0],[s*r*.75,y+.1,0],[s*r,y,0],[s*r,y-.12,0]],.022,6);m.tube(zav(s*r*.5,y-.12,.13,s,8),.012,4);m.push().T(s*r,y-.55,0);m.set(M.EMIT,0xfff0d8,.95);m.lathe([[0,0],[.12,.02],[.18,.12],[.19,.22]],12);m.set(M.METAL,0x14171a);m.lathe([[.24,.2],[.2,.3],[.09,.38],[.05,.46]],12);m.pop();m.light(s*r,y-.5,0,0xffd9a6,k>.9?30:16,.17)}m.pop();
 // оградка у газона
 m.set(M.METAL,0x1b1d1f);const g=(a,b,c,d)=>{const L=hypot(c-a,d-b),n=round(L/1.9);m.push().T(a,0,b).RY(-Math.atan2(d-b,c-a));for(const y of[.12,.46])m.tube([[0,y,0],[L,y,0]],.012,4);for(let i=0;i<=n;i++){const x=i*L/n;m.tube([[x,0,0],[x,.55,0]],.018,4);m.sphere(x,.57,0,.026,6);if(i<n){m.tube([[x,.12,0],[x+L/n,.46,0]],.008,3);m.tube([[x,.46,0],[x+L/n,.12,0]],.008,3)}}m.pop()};g(7.05,15.2,7.05,49.4);g(8.6,15.2,8.6,49.4);g(7.05,15.2,8.6,15.2);
 // синий бак на колёсах
 m.push().T(-1.6,0,-7.05).RY(.08);m.set(M.SMOOTH,0x1d57b0);{const s=m.n,B=[[-.62,.18,-.42],[.62,.18,-.42],[.62,.18,.42],[-.62,.18,.42]],T=[[-.7,1.08,-.55],[.7,1.08,-.55],[.7,1.08,.55],[-.7,1.08,.55]];for(let i=0;i<4;i++){const j=(i+1)%4,a=B[i],b=B[j],c=T[j],d=T[i];m.quad([b[0],b[1],b[2]],[a[0]-b[0],0,a[2]-b[2]],[c[0]-b[0],c[1]-b[1],c[2]-b[2]],.5)}}
 m.set(M.SMOOTH,0x2463c4);for(const s of[-1,1]){m.push().T(0,1.08,s*.28).RX(s*.22);m.rbox(-.74,0,-.31,.74,.06,.31,.03,.5);m.pop()}m.rbox(-.76,1.02,-.6,.76,1.09,.6,.02,.6);m.set(M.SMOOTH,0x17191b);for(const x of[-.5,.5])for(const z of[-.3,.3]){m.push().T(x,.09,z).RX(PI/2);m.lathe([[0,-.03],[.09,-.03],[.09,.03],[0,.03]],10);m.pop()}m.pop();
 m.pop();
 // дальний свет: фонарь на стене дома 11
 m.set(M.METAL,0x2c2f32);m.tube([[-36.28,7.1,1.2],[-35.6,7.5,1.2],[-34.9,7.45,1.2]],.03,6);m.set(M.EMIT,0xffc98a,.95);m.box(-35.0,7.34,1.05,-34.5,7.39,1.35,'y',2);m.set(M.METAL,0x4b4f52);m.box(-35.02,7.39,1.03,-34.48,7.47,1.37,'xXYzZ',2);m.light(-34.7,7.2,1.2,0xffbf7a,46,.2);m.end()}
export function skver(m,R0,{bike}){for(let i=0;i<30052;i++)R0();// старый сквер брал из общего ряда столько чисел: улица дальше остаётся прежней
 const R=rng(1930);m.push().T(U0,0,V0);zemlya(m,R);plity(m,R);stolb(m,R);ograda(m,R);lavki(m,R);derevya(m);torec(m,R);dvor(m,R);kromka(m,R,bike);
 m.begin('сквер машины','street');for(const[u,v,d,c,k]of AVTO)car(m,rng(round(u*10+v*7+900)),u,v,d,c,k,{seed:3});m.end();m.pop();
 // что видно за стеной
 m.begin('сквер дали','street');farRow(m,rng(77),[[-92,64],[-60,64]],{to:[-60,40],h:14,dh:3,c:[0xd9b8a4,0xd8c9a8],lit:.2,near:1});farRow(m,rng(78),[[-60,80],[-24,80]],{to:[-40,40],h:17,dh:3,c:[0xd9cfb4,0xcfc4ac],lit:.2,near:1});m.end()}
