// ─── Под куполом Зингера: офис в мансарде, круглая комната и винтовая лестница из неё в купол. ───
// Офис — по фото переговорной под крышей: белёный свод, кирпичный пол, длинный стол, чёрные стулья с высокой спинкой, кованая решётка с шипами над столом.
// Круглая комната под куполом и лестница известны только по описаниям, поэтому они простые [?]
// Система та же, что у дома: x на север вдоль канала, z к каналу, y вверх
import {M,lerp} from './mesh.js';import {SG,VL,stepY,DESK,RT} from './center_def.js';
const PI=Math.PI,sin=Math.sin,cos=Math.cos,abs=Math.abs,sqrt=Math.sqrt,RAD=PI/180;
const IRON=0x2b2c2c,WALL=0xdcd5c6,BRK=0xb08c80;
// плоский круг с круглой дырой не по центру: лучи идут от дыры; up — смотрит вверх
export function plate(m,R,c,h,y,nr,na,up){const s=m.n,b=c[0]*c[0]+c[1]*c[1]-R*R;for(let j=0;j<=nr;j++)for(let i=0;i<=na;i++){const a=i/na*2*PI,x=cos(a),z=sin(a),d=x*c[0]+z*c[1],r=lerp(h,-d+sqrt(d*d-b),j/nr);m.v(c[0]+x*r,y,c[1]+z*r,0,up?1:-1,0,c[0]+x*r,c[1]+z*r)}
 for(let j=0;j<nr;j++)for(let i=0;i<na;i++){const o=s+j*(na+1)+i,q=o+na+1;up?(m.tri(o,o+1,q+1),m.tri(o,q+1,q)):(m.tri(o,q+1,o+1),m.tri(o,q,q+1))}}
// свод: стены полтора метра, выше — пологая арка
const VH=1.5,VR=1.85,VN=16,VX=i=>-cos(i/VN*PI),VY=i=>VH+VR*sin(i/VN*PI);
function vault(m,u0,u1,v0,v1,Y){const c=(u0+u1)/2,w=(u1-u0)/2,P=[[-w,0,1,0],[-w,VH*.5,1,0],[-w,VH,1,0]],n=VN;for(let i=1;i<n;i++){const a=PI*(1-i/n),x=cos(a)*w,y=VH+sin(a)*VR,k=Math.hypot(cos(a)/w,sin(a)/VR);P.push([x,y,-cos(a)/w/k,-sin(a)/VR/k])}P.push([w,VH,-1,0],[w,VH*.5,-1,0],[w,0,-1,0]);
 const L=v1-v0,k=Math.round(L/.6),s=m.n,N=P.length,ls=[0];for(let i=1;i<N;i++)ls.push(ls[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));for(let j=0;j<=k;j++)for(let i=0;i<N;i++){const p=P[i];m.v(c+p[0],Y+p[1],-lerp(v0,v1,j/k),p[2],p[3],0,j/k*L,ls[i])}
 for(let j=0;j<k;j++)for(let i=0;i<N-1;i++){const o=s+j*N+i,q=o+N;m.tri(o,q+1,o+1);m.tri(o,q,q+1)}}
// торец свода с проёмом h: [x0,x1,верх]; f — куда смотрит (1 — к каналу)
function endwall(m,u0,u1,v,Y,h,f){const c=(u0+u1)/2,w=(u1-u0)/2,X=Array.from({length:VN+1},(_,i)=>[c+VX(i)*w,VY(i)]);for(const e of[h[0],h[1]]){const i=X.findIndex(q=>q[0]>e),[a,ya]=X[i-1],[b,yb]=X[i];X.splice(i,0,[e,lerp(ya,yb,(e-a)/(b-a))])}
 for(let i=0;i<X.length-1;i++){const[a,ya]=X[i],[b,yb]=X[i+1],g=(a+b)/2,y0=g>h[0]&&g<h[1]?h[2]:0,n=Math.max(1,Math.round((Math.max(ya,yb)-y0)/.7)),s=m.n;for(let j=0;j<=n;j++)for(const[x,y1]of[[a,ya],[b,yb]]){const y=lerp(y0,y1,j/n);m.v(x,Y+y,-v,0,0,f,x,y)}for(let j=0;j<n;j++){const o=s+j*2;f>0?(m.tri(o,o+1,o+3),m.tri(o,o+3,o+2)):(m.tri(o,o+3,o+1),m.tri(o,o+2,o+3))}}}
// чёрный стул с высокой спинкой и гвоздиками; сидящий смотрит в +z
function chair(m,x,y,z,a){m.push().T(x,y,z).RY(a);m.set(M.GLOSS,0x1a1614);for(const e of[-1,1])for(const f of[-1,1])m.box(e*.2-.02,0,f*.19-.02,e*.2+.02,.42,f*.19+.02,'xXzZ',2);m.set(M.LEATHER,0x17171a);m.box(-.24,.40,-.22,.24,.5,.24,'xXyYzZ',2);m.box(-.24,.5,-.26,.24,1.2,-.19,'xXYzZ',2);m.set(M.CHROME,0xc9c7c0);for(let i=0;i<6;i++)for(const e of[-1,1]){const h=.57+i*.115;m.quad([e*.215+.01,h,-.262],[-.02,0,0],[0,.02,0],1)}m.pop()}
// настенный кованый светильник: планка, рожок, огонь
function sconce(m,x,y,z,a){m.push().T(x,y,z).RY(a);m.set(M.METAL,IRON);m.box(-.055,-.3,0,.055,.24,.025,'xXyYZ',2);m.tube([[0,-.08,.02],[0,-.1,.12],[0,.02,.14]],.014,4);m.lathe([[.012,0],[.05,.05],[.055,.07]],6);m.push().T(0,.0,.14);m.lathe([[.012,-.2],[.026,.0],[.055,.04]],6);m.pop();m.set(M.EMIT,0xffd49a,.9);m.sphere(0,.11,.14,.055,8,.085);m.pop();const s=sin(a),c=cos(a);m.light(x+s*.3,y+.14,z+c*.3,0xffd0a0,2.6,.09)}
const chain=(m,x,z,y0,y1)=>m.tube([[x,y0,z],[x,y1,z]],.008,3);
// кованая решётка с шипами над столом
function grid(m,x,y,z,W,L,top){m.push().T(x,y,z);m.set(M.METAL,IRON);for(const e of[-1,0,1])m.box(e*W/2-.018,-.02,-L/2-.08,e*W/2+.018,.02,L/2+.08,'xXyYzZ',4);const n=6;for(let i=0;i<=n;i++){const q=lerp(-L/2,L/2,i/n);m.box(-W/2-.08,-.018,q-.018,W/2+.08,.022,q+.018,'xXyYzZ',4);for(const e of[-1,0,1])if(e||i%2)m.tube([[e*W/2,0,q],[e*W/2,-.24,q]],t=>.024*(1-t)+.002,4)}for(const e of[-1,1]){m.box(e*W/2-.012,.22,-L/2,e*W/2+.012,.245,L/2,'xXyYzZ',4);for(const f of[-1,-.34,.34,1]){m.box(e*W/2-.013,0,f*L/2-.013,e*W/2+.013,.24,f*L/2+.013,'xXzZ',2);if(abs(f)<1)chain(m,e*W/2,f*L/2,.24,top-y)}}
 m.set(M.EMIT,0xfff0d2,.95);for(const f of[-.75,-.25,.25,.75])m.sphere(f>0?.12:-.12,-.01,f*L/2,.035,6);for(const f of[-.55,.55])m.light(0,-.12,f*L/2,0xffe8cc,6,.16);m.pop()}
// кирпичный плинтус вдоль стены
const skirt=(m,x0,z0,x1,z1)=>m.box(Math.min(x0,x1)-.02,SG.ofl,Math.min(z0,z1)-.02,Math.max(x0,x1)+.02,SG.ofl+.13,Math.max(z0,z1)+.02,'xXYzZ',1);
export function ofis(m,frame,lift){const Y=SG.ofl,[u0,u1,v0,v1]=SG.land,D=SG.dome,dw=.65,dh=2.15;m.begin('офис Зингера','cen');m.push();frame(m);
 // ── офис ──
 m.set(M.PLASTER,WALL);vault(m,u0,u1,v0,v1,Y);endwall(m,u0,u1,v0,Y,[SG.pd-dw,SG.pd+dw,dh],-1);endwall(m,u0,u1,v1,Y,[SG.pl-1.1,SG.pl+1.1,2.9],1);lift(m,SG.pl-1.1,SG.pl+1.1,Y,-v1,2.9,'К');
 m.set(M.BRICK,BRK);m.quad([u0,Y,-v0],[u1-u0,0,0],[0,0,-(v1-v0)],.7);skirt(m,u0,-v0,u0,-v1);skirt(m,u1,-v0,u1,-v1);skirt(m,u0,-v1,SG.pl-1.1,-v1);skirt(m,SG.pl+1.1,-v1,u1,-v1);skirt(m,u0,-v0,SG.pd-dw,-v0);skirt(m,SG.pd+dw,-v0,u1,-v0);
 {const[a,b,c,d]=DESK,x=(a+b)/2;m.set(M.WOOD,0x4b3524);m.box(a,Y+.70,-d,b,Y+.76,-c,'xXyYzZ',.6);m.set(M.METAL,0x3a2c20);for(let i=1;i<6;i++){const z=-lerp(c,d,i/6);m.box(a-.004,Y+.698,z-.012,b+.004,Y+.763,z+.012,'xXYzZ',1.3)}m.set(M.GLOSS,0x1d1815);for(const z of[-c-.55,-d+.55])m.box(x-.38,Y,z-.06,x+.38,Y+.70,z+.06,'xXzZ',1);
  for(let i=0;i<4;i++){const z=-lerp(c+.55,d-.55,i/3);chair(m,a-.22,Y,z,PI/2+.06*(i%2?1:-1));chair(m,b+.22,Y,z,-PI/2+.05*(i%3-1))}
  // на столе: пара бутылок воды, стаканы, бумага
  m.set(M.SMOOTH,0xf2efe6);m.box(x-.3,Y+.761,-c-1.0,x-.09,Y+.764,-c-.7,'Y',1);m.set(M.GLOSS,0x1f5a33);for(let i=0;i<4;i++){m.push().T(x+.1+.07*(i%2),Y+.76,-c-2.3-.08*(i>>1));m.lathe([[.03,0],[.03,.15],[.012,.2],[.012,.24]],7);m.pop()}
  grid(m,x,Y+2.2,-(c+d)/2,.95,3.3,Y+VH+VR)}
 for(const v of[11.2,15.9]){sconce(m,u0+.03,Y+1.38,-v,PI/2);sconce(m,u1-.03,Y+1.38,-v,-PI/2)}
 // решётка с двумя экранами в торце
 {const x0=6.35,x1=8.05,z=-v0-.06;m.set(M.METAL,IRON);for(let i=0;i<=7;i++){const x=lerp(x0,x1,i/7),h=1.95+(i%3===1?.18:0)-(i>5?.14:0);m.box(x-.011,Y+.1,z-.011,x+.011,Y+h,z+.011,'xXzZ',2)}for(let i=0;i<=8;i++){const y=Y+.2+i*.205;m.box(x0-.06,y-.01,z-.018,x1+.06,y+.01,z+.004,'yYz',2)}for(const y of[.62,1.26]){m.set(M.SMOOTH,0xe9e9e6);m.box(6.72,Y+y,z-.075,7.72,Y+y+.58,z-.035,'xXyYz',2);m.set(M.SMOOTH,0x0b0c0e);m.quad([7.7,Y+y+.02,z-.077],[-.96,0,0],[0,.54,0],1)}}
 // белая доска на колёсиках
 {m.push().T(u0+.33,Y,-13.5).RY(PI/2);m.set(M.SMOOTH,0xf1f1ec);m.box(-.75,.8,-.015,.75,1.72,.015,'xXyYzZ',.6);m.set(M.METAL,0xb9bcb8);for(const e of[-1,1]){m.tube([[e*.77,.1,0],[e*.77,1.76,0]],.018,5);m.tube([[e*.77,.1,-.26],[e*.77,.1,.26]],.018,5)}m.tube([[-.77,.5,0],[.77,.5,0]],.014,4);m.pop()}
 for(const v of[11.2,13.7,16.2])for(const u of[3.9,7.7])m.probe(u,Y+1.3,-v);
 // ── проём в круглую комнату ──
 const ze=-(D[1]+sqrt(SG.rr**2-dw*dw));m.set(M.PLASTER,WALL);const X0=SG.pd-dw,X1=SG.pd+dw,dz=ze+v0;m.quad([X0,Y,-v0+dz],[0,0,-dz],[0,dh,0],.7);m.quad([X1,Y,-v0],[0,0,dz],[0,dh,0],.7);m.quad([X0,Y+dh,-v0],[2*dw,0,0],[0,0,dz],.7);m.set(M.BRICK,BRK);m.quad([X0,Y,ze+.12],[2*dw,0,0],[0,0,-dz-.12],.7);
 m.pop();m.push();frame(m);m.T(D[0],0,-D[1]);
 // ── круглая комната: стена, пол, потолок с проёмом ──
 const R=SG.rr,H=3.32,cx=VL.c[0]-D[0],cz=D[1]-VL.c[1];m.set(M.PLASTER,WALL);{const n=48,rows=[0,.13,1.1,dh,H],s=m.n;for(const y of rows)for(let i=0;i<=n;i++){const a=i/n*2*PI,c=cos(a),d=sin(a);m.v(c*R,Y+y,d*R,-c,0,-d,a*R,y)}for(let j=0;j<rows.length-1;j++)for(let i=0;i<n;i++){if(j<3&&(i===35||i===36))continue;const o=s+j*(n+1)+i,q=o+n+1;m.tri(o,o+1,q+1);m.tri(o,q+1,q)}}
 plate(m,R+.06,[cx,cz],VL.hole,Y+H-.01,5,40,0);m.set(M.BRICK,BRK);{const s=m.n,n=40;for(let j=0;j<=6;j++)for(let i=0;i<=n;i++){const a=i/n*2*PI,r=(R+.03)*j/6;m.v(cos(a)*r,Y,sin(a)*r,0,1,0,cos(a)*r,sin(a)*r)}for(let j=0;j<6;j++)for(let i=0;i<n;i++){const o=s+j*(n+1)+i,q=o+n+1;if(j)m.tri(o,o+1,q+1);m.tri(o,q+1,q)}}
 // толща пола купола по краю проёма
 m.set(M.METAL,0x4a524e);{const s=m.n,n=32;for(const y of[Y+H,SG.fl+.012])for(let i=0;i<=n;i++){const a=i/n*2*PI,c=cos(a),d=sin(a);m.v(cx+c*VL.hole,y,cz+d*VL.hole,-c,0,-d,a,y)}for(let i=0;i<n;i++){const o=s+i,q=o+n+1;m.tri(o,o+1,q+1);m.tri(o,q+1,q)}}
 // круглый стол, четыре стула, кованое кольцо с лампами
 {const x=RT[0]-D[0],z=D[1]-RT[1];m.push().T(x,Y,z);m.set(M.WOOD,0x4a3020);m.lathe([[0,.70],[RT[2]-.02,.70],[RT[2],.72],[RT[2],.755],[RT[2]-.02,.76],[0,.76]],24);m.set(M.METAL,IRON);m.lathe([[.34,0],[.3,.04],[.06,.1],[.05,.7]],12);m.pop();for(let i=0;i<4;i++){const a=(40+90*i)*RAD;chair(m,x+cos(a)*.98,Y,z+sin(a)*.98,-a-PI/2)}
  m.push().T(x,Y+2.35,z);m.set(M.METAL,IRON);m.tube(Array.from({length:20},(_,i)=>[cos(i*PI/10)*.5,0,sin(i*PI/10)*.5]),.02,4,true);for(let i=0;i<3;i++){const a=i*PI*2/3;m.tube([[cos(a)*.5,0,sin(a)*.5],[0,.6,0]],.008,3)}m.tube([[0,.6,0],[0,H-2.35,0]],.01,4);for(let i=0;i<6;i++){const a=i*PI/3+.3,p=[cos(a)*.5,sin(a)*.5];m.set(M.METAL,IRON);m.tube([[p[0],0,p[1]],[p[0],-.16,p[1]]],t=>.02*(1-t)+.002,4);m.set(M.EMIT,0xffdcaa,.9);m.sphere(p[0],.07,p[1],.04,6,.055)}m.pop();m.light(x,Y+2.3,z,0xffdfbc,7.5,.3)}
 for(const a of[215,325])sconce(m,cos(a*RAD)*(R-.03),Y+1.72,sin(a*RAD)*(R-.03),-a*RAD-PI/2);
 for(const[x,z]of[[0,-1.6],[-.4,1.9],[-2.4,-.8],[0,-4.4]])m.probe(x,Y+1.3,z);
 stairs(m,cx,cz);m.pop();m.end()}
// ── винтовая лестница: чугунные ступени на столбе, перила; наверху — ограда вокруг проёма ──
function stairs(m,cx,cz){const{r,a0,da,n,hole}=VL,Y=SG.ofl,F=SG.fl,H=(F-Y)/n,at=s=>a0-s*da;m.push().T(cx,0,cz);m.set(M.METAL,0x3d4542);m.tube([[0,Y,0],[0,(Y+F)/2,0],[0,F+1.05,0]],.07,10);m.lathe([[.17,Y],[.17,Y+.03],[.1,Y+.06],[.075,Y+.12]],14);m.sphere(0,F+1.08,0,.085,10);
 // ступень: рифлёный верх, низ, кромка; под передним краем — кронштейн аркой
 const tread=(y,a,b,k,R)=>{const P=[[a,.06]];for(let i=0;i<=k;i++)P.push([lerp(a,b,i/k),R]);P.push([b,.06]);const Q=P.map(([q,e])=>[cos(q)*e,sin(q)*e]);for(const u of[1,0]){m.set(u?M.PLATE:M.METAL,u?0x6c7572:0x3d4542);const s=m.n;for(const p of Q)m.v(p[0],u?y:y-.03,p[1],0,u?1:-1,0,p[0],p[1]);for(let i=1;i<Q.length-1;i++)u?m.tri(s,s+i,s+i+1):m.tri(s,s+i+1,s+i)}for(let e=0;e<Q.length-1;e++){const p=Q[e],q=Q[e+1];m.quad([p[0],y-.03,p[1]],[q[0]-p[0],0,q[1]-p[1]],[0,.03,0],1)}};
 for(let i=0;i<n-1;i++){const y=Y+H*(i+1),a=at(i-.12),b=at(i+1);tread(y,a,b,2,r);const c=cos(a),d=sin(a),W=[[.07,-.27],[.16,-.13],[.36,-.055],[.68,-.06],[.92,-.13],[1.06,-.26]];for(const sd of[1,-1]){const s=m.n;for(const[q,yy]of W){m.v(c*q-d*sd*.012,y-.02,d*q+c*sd*.012,-d*sd,0,c*sd,q,0);m.v(c*q-d*sd*.012,y+yy,d*q+c*sd*.012,-d*sd,0,c*sd,q,yy)}for(let e=0;e<W.length-1;e++){const o=s+e*2;sd>0?(m.tri(o,o+1,o+3),m.tri(o,o+3,o+2)):(m.tri(o,o+3,o+1),m.tri(o,o+2,o+3))}}}
 tread(F,at(n-1.12),at(VL.end),8,hole);
 // перила на лестнице — до уровня пола купола
 const e=13.4,h=.95,R=r-.02,rp=(s,y)=>[cos(at(s))*R,y,sin(at(s))*R];m.set(M.METAL,0x2f3634);m.tube(Array.from({length:28},(_,i)=>{const s=lerp(.45,e,i/27);return rp(s,Y+H*(s+.5)+h)}),.022,5);for(let i=0;i<=e;i++){const y=stepY(i+.1);m.tube([rp(i+.45,y),rp(i+.45,Y+H*(i+.95)+h)],i?.011:.022,i?4:6)}m.sphere(...rp(.45,Y+H*.95+h+.03),.04,8);
 // ограда вокруг проёма в полу купола: круг без того места, где выходят
 const s0=VL.end-18+.1,s1=n-1-.1,q=(s,y)=>[cos(at(s))*(hole+.03),y,sin(at(s))*(hole+.03)],k=24;for(const y of[1.0,.52])m.tube(Array.from({length:k+1},(_,i)=>q(lerp(s0,s1,i/k),F+y)),y>.6?.024:.013,y>.6?6:4);for(let i=0;i<=14;i++){const s=lerp(s0,s1,i/14),b=i%14===0;m.tube([q(s,F-.02),q(s,F+1.0)],b?.026:.011,b?6:4);if(b)m.sphere(...q(s,F+1.04),.042,8)}m.pop()}
