// ─── Казанский собор: портик на Невский, крылья колоннады, порталы-проезды, барабан и купол ───
// Контур — с карты. Высоты, шаг колонн, двери, ниши и рельефы сняты с фотографий (камера каждого снимка найдена
// по контуру), общий масштаб — по 71,5 м до верха креста.
// Свои оси: x вдоль фасада на восток, z на юг, y от мостовой, начало под крестом; фасад на Невский смотрит в −z.
// Смотрят на собор только с севера (Невский, крыша Зингера): южная сторона — гладкие стены без деталей.
import {M,rng,lerp} from './mesh.js';
import {CX} from './center_def.js';
import {capit} from './isaac.js';
const {PI,sin,cos,abs,max,min,round,sqrt,atan2,hypot:hyp}=Math;
// пудостский камень: серо-жёлтый; промытый дождём светлее, под навесом темнее; базы — тёмный чугун; ступени — гранит
const S1=[.715,.68,.575],S2=[.765,.745,.675],S3=[.60,.565,.475],GR=[.60,.585,.555],BD=[.25,.255,.26],DR=[.60,.535,.415],TR=[.335,.365,.345],CU=[.41,.535,.465],CD=[.25,.355,.305],BZ=[.115,.095,.075],GO=0xf0b64a,GL=0x1b2125;
const F=1.8,KT=15.1,KC=18.32;// пол колоннады, верх капителей, верх карниза
// ── помощники ──
// треугольник сам встаёт наружу — по нормалям вершин
function tr(m,a,b,c){const p=m.pos,q=m.nrm,A=a*3,B=b*3,C=c*3,ux=p[B]-p[A],uy=p[B+1]-p[A+1],uz=p[B+2]-p[A+2],vx=p[C]-p[A],vy=p[C+1]-p[A+1],vz=p[C+2]-p[A+2],s=k=>q[a*4+k]+q[b*4+k]+q[c*4+k];
 (uy*vz-uz*vy)*s(0)+(uz*vx-ux*vz)*s(1)+(ux*vy-uy*vx)*s(2)<0?m.tri(a,c,b):m.tri(a,b,c)}
const q4=(m,a,b,c,d)=>{tr(m,a,b,c);tr(m,a,c,d)};
// ломаная: наружу смотрит (dz,−dx). На дугах нормали сглажены, на углах — ус
function way(P,t=4.2,closed=0){const n=P.length,E=[],W=[];for(let i=0;i<n-(closed?0:1);i++){const a=P[i],b=P[(i+1)%n],l=hyp(b[0]-a[0],b[1]-a[1]);if(l>.01)E.push({a,b,l,n:[(b[1]-a[1])/l,-(b[0]-a[0])/l]})}
 const N=E.length,V=i=>{const p=E[closed?(i-1+N)%N:max(0,i-1)],q=E[closed?i%N:min(N-1,i)],c=p.n[0]*q.n[0]+p.n[1]*q.n[1],k=1/max(.2,1+c);return{o:[(p.n[0]+q.n[0])*k,(p.n[1]+q.n[1])*k],s:c>.95}};
 let L=0;E.forEach((e,i)=>{const A=V(i),B=V(i+1),k=max(1,round(e.l/t)),u=A.s?A.o:e.n,v=B.s?B.o:e.n;for(let j=i&&A.s?1:0;j<=k;j++){const f=j/k,g=(a,b)=>lerp(a,b,f);W.push({x:g(e.a[0],e.b[0]),z:g(e.a[1],e.b[1]),ox:g(A.o[0],B.o[0]),oz:g(A.o[1],B.o[1]),nx:g(u[0],v[0]),nz:g(u[1],v[1]),s:L+e.l*f,c:!j})}L+=e.l});return W}
// профиль вдоль ломаной снизу вверх: [вынос,высота, вынос,высота, материал,цвет,альфа]
function band(m,W,S){for(const[d0,y0,d1,y1,mat,c,al]of S){m.set(mat,c,al??1);const l=hyp(d1-d0,y1-y0)||1,r=(y1-y0)/l,u=(d0-d1)/l,s=m.n;for(const w of W){m.v(w.x+w.ox*d0,y0,w.z+w.oz*d0,w.nx*r,u,w.nz*r,w.s,y0);m.v(w.x+w.ox*d1,y1,w.z+w.oz*d1,w.nx*r,u,w.nz*r,w.s,y0+l)}for(let i=1;i<W.length;i++)if(!W[i].c){const a=s+i*2-2;q4(m,a,a+2,a+3,a+1)}}}
// расставить вдоль ломаной с шагом; e — и на самых концах; a, b — отступы
function along(P,step,fn,o={}){const E=[];let L=0;for(let i=0;i<P.length-1;i++){const l=hyp(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]);E.push([L,l,P[i],P[i+1]]);L+=l}const a=o.a??0,b=L-(o.b??0),n=max(1,round((b-a)/step));for(let i=0;i<n+(o.e?1:0);i++){const s=a+(b-a)*(i+(o.e?0:.5))/n,q=E.find(q=>s<=q[0]+q[1]+1e-6)??E.at(-1),f=(s-q[0])/q[1];fn(lerp(q[2][0],q[3][0],f),lerp(q[2][1],q[3][1],f),(q[3][1]-q[2][1])/q[1],-(q[3][0]-q[2][0])/q[1],i,n)}}
const at=(m,x,z,nx,nz,fn)=>{m.push().T(x,0,z).RY(atan2(nx,nz));fn();m.pop()};
// грань a→b как лист: x слева направо, если смотреть снаружи, z наружу
const face=(m,a,b,fn)=>{const l=hyp(b[0]-a[0],b[1]-a[1]);at(m,b[0],b[1],(b[1]-a[1])/l,-(b[0]-a[0])/l,()=>fn(l))};
const bx=(m,x0,x1,y0,y1,z0,z1,f='xXyYZ',t=4)=>m.box(x0,y0,z0,x1,y1,z1,f,t);
// тело вращения; третье число — оттенок кольца, o.r и o.k — рубчик по кругу
function lat(m,P,n,o={}){const s=m.n,c=m.c,a0=o.a0??0,a1=o.a1??2*PI;for(let i=0;i<P.length;i++){const p=P[max(0,i-1)],q=P[min(P.length-1,i+1)],nr=q[1]-p[1],ny=p[0]-q[0];for(let j=0;j<=n;j++){const a=a0+(a1-a0)*j/n,C=cos(a),D=sin(a),r=P[i][0]*(o.r?o.r(j,i):1),k=(P[i][2]??1)*(o.k?o.k(j,i):1);m.c=c.map(v=>min(1,v*k));m.v(C*r,P[i][1],D*r,nr*C,ny,nr*D,a*P[i][0],P[i][1])}}m.c=c;for(let i=0;i<P.length-1;i++)for(let j=0;j<n;j++){const a=s+i*(n+1)+j;q4(m,a,a+1,a+n+2,a+n+1)}}
const rings=(m,P,n)=>{for(let i=0;i<P.length-1;i++)lat(m,[P[i],P[i+1]],n)};// с резкими рёбрами
// ── ордер ──
// С чего смотрят: тротуар Невского от Казанской улицы до канала и крыша Зингера. Отвёрнутую от них половину колонн не строим;
// если когда-нибудь пустят ближе — раздвинуть эти две точки, и колонны сами закроются со всех сторон
const V0=[-28,-160],V1=[44,-163];
// колонна 13,3 м, низ 1,46 м, верх 1,2 м; na — куда смотрит капитель. q: 2 — первый ряд (желобки, листья), 1 — следующие, 0 — дальние
function kol(m,x,z,q,na=PI){const g=([a,b])=>atan2(a-x,b-z),u0=g(V0),u1=g(V1),D=a=>atan2(sin(a),cos(a)),mid=u0+D(u1-u0)/2,rt=na+round(D(mid-na)/(PI/2))*PI/2,h=abs(D(u1-u0))/2+1.72,c=PI/2-D(mid-rt),o={a0:c-h,a1:c+h},n=k=>max(5,round(k*h/PI));
 m.push().T(x,F,z).RY(rt);m.set(M.CONCRETE,BD);m.box(-.97,0,-.97,.97,.24,.97,'xXYZ',9);lat(m,q>1?[[.95,.24],[1,.38],[.86,.52],[.92,.62],[.75,.80]]:[[.96,.24],[.94,.55],[.75,.80]],n(q>1?14:9),o);
 m.set(M.STONE,S1);if(q>1)lat(m,[[.73,.80,.93],[.715,4.4],[.665,8.2],[.605,11.5,.95]],n(12)*2,{...o,r:j=>j&1?.965:1,k:j=>j&1?.84:1.04});else lat(m,[[.73,.80,.93],[.705,5.4],[.605,11.5,.95]],n(q?12:9),o);
 m.T(0,11.5,0);if(q>1)capit(m,.605,KT-F-11.5,0,1);else{lat(m,[[.61,0,.8],[.69,.10,1.05],[.62,.18,.6],[.70,.66,1.1],[.62,.74,.62],[.80,1.18,1.12],[.70,1.26,.6],[.94,1.5,1]],n(9),o);m.box(-.92,1.48,-.92,.92,1.8,.92,'xXyZ',9)}m.pop()}
// пилястра: ось x, полуширина w, выступ d от стены z
function pil(m,x,w,z,y0,y1,d,q=1){m.set(M.CONCRETE,BD);bx(m,x-w-.2,x+w+.2,y0,y0+.26,z,z+d+.2,'xXYZ');bx(m,x-w-.1,x+w+.1,y0+.26,y0+.72,z,z+d+.1,'xXYZ');const yc=y1-1.8;m.set(M.STONE,S1);bx(m,x-w,x+w,y0+.72,yc,z,z+d,'xXZ',3.6);
 m.set(M.STONE,S3);if(q)for(let i=0;i<5;i++){const c=x-w+2*w*(i+.5)/5;m.quad([c-w*.085,y0+1.2,z+d+.03],[w*.17,0,0],[0,yc-y0-1.6,0],5)}
 m.set(M.STONE,S1);if(q){m.push().T(x,yc,z+d*.4);const a=.605,k=w*.84/a;m.mul([k,0,0,0,1,0,0,0,.55]);capit(m,a,1.8,0,1);m.pop()}else{bx(m,x-w-.05,x+w+.05,yc,yc+.8,z,z+d+.06,'xXyZ');bx(m,x-w-.2,x+w+.2,yc+.8,yc+1.45,z,z+d+.2,'xXyZ');bx(m,x-w-.32,x+w+.32,yc+1.45,y1,z,z+d+.32,'xXyZ')}}
// ── антаблемент: архитрав в две ленты, гладкий фриз, полочка, поле под кронштейны, слезник ──
const st=(...a)=>[...a,M.STONE,S1];
const ANT=[st(0,KT,0,15.82),st(0,15.82,.15,16.02),st(.15,16.02,0,16.08),st(0,16.08,0,17.3),[0,17.3,.22,17.52,M.STONE,S3],[.22,17.52,.22,17.96,M.STONE,S3],[.22,17.96,1.0,17.96,M.STONE,S3],[1.0,17.96,1.0,KC,M.STONE,S1]];
const ANT0=[st(0,KT,0,15.98),st(0,15.98,0,17.5),[0,17.5,1.0,17.96,M.STONE,S3],[1.0,17.96,1.0,KC,M.STONE,S1]];
const SIM=[[1.0,KC,1.12,18.62,M.STONE,S2],[1.12,18.62,.1,18.74,M.TIN,TR,.15]];
const mod=(m,x,z,nx,nz)=>at(m,x,z,nx,nz,()=>{m.set(M.STONE,S1);bx(m,-.21,.21,17.58,17.96,.2,.86,'xXyZ',9)});// кронштейн под карнизом
// тройной венок на фризе над колонной
function ven(m,x,z,nx,nz,k=1){at(m,x,z,nx,nz,()=>{m.set(M.STONE,[.47,.44,.365]);for(let i=-1;i<2;i++){const s=m.n,n=9;for(let j=0;j<=n;j++){const a=j/n*2*PI,C=cos(a),D=sin(a);for(const r of[.25,.42])m.v(i*.56*k+C*r*k,16.68+D*r*k,.07+.02*abs(i),C*(r>.3?.5:-.5),D*(r>.3?.5:-.5),.8,C*r,D*r)}for(let j=0;j<n;j++)q4(m,s+j*2,s+j*2+1,s+j*2+3,s+j*2+2)}})}
// ── лепка: фигуры рельефа подушечками — тёмный край, светлая середина. Пять поз: стоит, шагает, склонился, сидит, воздел руки ──
const PZ=[[[0,-.13,0,.12,0,.11,.30,.10,.48,-.11,.48,-.14,.25],[.03,-.12,.45,.11,.45,.14,.74,.04,.82,-.10,.80,-.15,.66],[.02,.10,.76,.30,.66,.33,.71,.12,.82],.01,.905],
 [[0,.10,0,.22,0,.16,.25,.06,.46,-.06,.44],[0,-.27,0,-.17,0,-.02,.30,.04,.46,-.10,.46],[.03,-.11,.43,.08,.43,.20,.72,.12,.82,-.01,.78],[.02,.12,.74,.30,.92,.27,.97,.06,.80],.17,.90],
 [[0,-.24,0,.20,0,.16,.14,-.02,.30,-.24,.26],[.03,-.20,.22,0,.24,.16,.46,.10,.56,-.10,.46],[.02,.08,.42,.30,.32,.32,.37,.12,.50],.18,.61],
 [[0,-.22,0,.02,0,.02,.24,-.22,.24],[0,.10,0,.22,0,.20,.27,.08,.27],[.02,-.16,.20,.18,.22,.20,.34,-.14,.38],[.03,-.18,.30,.02,.32,.06,.62,-.04,.68,-.18,.60],[.05,-.04,.56,.20,.44,.22,.49,-.02,.62],-.05,.77],
 [[0,-.12,0,-.02,0,0,.46,-.12,.46],[0,.03,0,.13,0,.11,.46,0,.46],[.03,-.11,.44,.11,.44,.15,.76,0,.82,-.15,.76],[.02,-.12,.74,-.31,.92,-.34,.88,-.14,.66],[.02,.12,.74,.28,.58,.31,.62,.14,.80],0,.90]];
function fig(m,x,y,h,R,z,c){const P=PZ[R()*5|0],k=(R()<.5?-1:1)*h*(1.05+R()*.2),dk=c.map(v=>v*.60),lt=c.map(v=>min(1,v*1.12)),pad=(q,d)=>{const s=m.n,n=q.length/2;let a=0,b=0;for(let i=0;i<n;i++){a+=q[i*2]/n;b+=q[i*2+1]/n}m.c=lt;m.v(x+a*k,y+b*h,z+(d+.07)*h,0,.25,1,a,b);m.c=dk;for(let i=0;i<n;i++)m.v(x+q[i*2]*k,y+q[i*2+1]*h,z+d*h,(q[i*2]-a)*Math.sign(k)*7,(q[i*2+1]-b)*5+.3,1,q[i*2],q[i*2+1]);for(let i=0;i<n;i++)tr(m,s,s+1+i,s+1+(i+1)%n)};
 for(const q of P)if(q.length)pad(q.slice(1),q[0]);const hx=P.at(-2),hy=P.at(-1);pad([0,1,2,3,4].flatMap(i=>[hx+cos(i*1.257+.3)*.062,hy+sin(i*1.257+.3)*.078]),.04)}
function rel(m,x0,x1,y0,y1,n,z,R,o={}){const H=y1-y0,c=o.c??S2;m.set(M.STONE,S3.map(v=>v*.8));m.quad([x0,y0,z],[x1-x0,0,0],[0,H,0],3);m.set(M.STONE,o.f??S1);const f=o.w??.16;for(const[a,b,e,g]of[[x0-f,x1+f,y0-f,y0],[x0-f,x1+f,y1,y1+f],[x0-f,x0,y0,y1],[x1,x1+f,y0,y1]])bx(m,a,b,e,g,z-.05,z+.12,'xXyYZ',6);m.set(M.STONE,c);for(let i=0;i<n;i++)fig(m,lerp(x0+.3,x1-.3,(i+.5)/n)+(R()-.5)*.25,y0+.05,H*.93,R,z+.04+.05*(i&1),c);m.c=c}
// окно: наличник, стекло, светлый переплёт
function okno(m,x,w,y0,y1,z,o={}){const f=o.f??.24;m.set(M.STONE,o.c??S2);bx(m,x-w-f,x-w,y0,y1,z,z+.16,'xXZ',9);bx(m,x+w,x+w+f,y0,y1,z,z+.16,'xXZ',9);bx(m,x-w-f,x+w+f,y1,y1+f,z,z+.18,'xXyYZ',9);bx(m,x-w-f-.1,x+w+f+.1,y0-.22,y0,z,z+.26,'xXyYZ',9);m.set(M.GLOSS,o.g??GL);m.quad([x-w,y0,z+.04],[2*w,0,0],[0,y1-y0,0],9);m.set(M.PLASTER,o.p??[.50,.50,.47]);const q=(a,b,c,d)=>m.quad([a,c,z+.09],[b-a,0,0],[0,d-c,0],9);q(x-.08,x+.08,y0,y1);for(const e of o.h??[.5])q(x-w,x+w,lerp(y0,y1,e)-.07,lerp(y0,y1,e)+.07)}
// ── крылья: дуга к площади, дуга наружу, между ними четыре ряда колонн ──
const C0=[0,-74.84],R0=43.64,C1=[-.95,-72.28],R1=54,rad=PI/180;
const far=(k,a,R=R1)=>{const d=[k*sin(a),cos(a)],w=[C0[0]-C1[0],C0[1]-C1[1]],b=d[0]*w[0]+d[1]*w[1];return-b+sqrt(b*b-w[0]*w[0]-w[1]*w[1]+R*R)};// расстояние до наружного края по лучу
const pt=(k,a,r)=>[C0[0]+k*sin(a)*r,C0[1]+cos(a)*r];
const steps=(a,b,n)=>Array.from({length:n+1},(_,i)=>lerp(a,b,i/n));
const row=(k,a,f)=>pt(k,a,lerp(R0+1.75,far(k,a)-1.75,f));
// лист между дугами: r0(a), r1(a); up — смотрит вверх или вниз
function sheet(m,k,A,r0,r1,y,up,nr=1){const s=m.n;for(const a of A)for(let j=0;j<=nr;j++){const p=pt(k,a,lerp(r0(a),r1(a),j/nr));m.v(p[0],y,p[1],0,up,0,p[0],p[1])}for(let i=0;i<A.length-1;i++)for(let j=0;j<nr;j++){const a=s+i*(nr+1)+j;q4(m,a,a+1,a+nr+2,a+nr+1)}}
function wing(m,k){const arc=(a,b,n,r)=>{const P=steps(a*rad,b*rad,n).map(a=>pt(k,a,typeof r==='function'?r(a):r));return k>0?P:P.reverse()};
 const TH=i=>(21+6.42*i)*rad,IN=arc(17.6,89.5,17,R0+1.1),Wi=way(IN,9),A=steps(15.3*rad,89.5*rad,15),B=steps(15.3*rad,66*rad,11);
 const ed=a=>{const r=far(k,a),D=k>0?[49.27,-52.85]:[51,-52.89],E=k>0?[42.6,-75.2]:[43.1,-74.4],dx=E[0]-D[0],dz=E[1]-D[1],q=((D[0])*dz-(D[1]-C0[1])*dx)/(sin(a)*dz-cos(a)*dx);return a>66*rad?min(r,max(R0+2.4,q)):r};// у портала галерея кончается на линии проезда
 band(m,Wi,[...ANT,...SIM,[.12,18.7,.12,19.95,M.STONE,S2],[.12,19.95,-.42,19.95,M.STONE,S2],[-.40,21.5,.17,21.5,M.STONE,S3],[.17,21.5,.17,21.98,M.STONE,S2],[.17,21.98,-.42,21.98,M.STONE,S2]]);
 // потолок, балки над рядами, пол, настил наверху
 m.set(M.STONE,S3);sheet(m,k,A,a=>R0+2.4,ed,16.6,-1,2);sheet(m,k,A,a=>R0+1.2,a=>R0+2.42,KT,-1);
 for(const f of[.3,.7,1]){const L=f>.5?B:A.filter(a=>a<80*rad),g=a=>lerp(R0+1.75,far(k,a)-1.75,f),s=m.n;sheet(m,k,L,a=>g(a)-.6,a=>g(a)+.6,KT,-1);const e=m.n;for(const a of L){const p=pt(k,a,g(a)-.6);for(const y of[KT,16.6])m.v(p[0],y,p[1],-k*sin(a),0,-cos(a),a*g(a),y)}for(let i=0;i<L.length-1;i++){const b=e+i*2;q4(m,b,b+1,b+3,b+2)}}
 m.set(M.CONCRETE,GR);sheet(m,k,A,a=>R0+.4,ed,F,1,2);m.set(M.TIN,TR,.15);sheet(m,k,A,a=>R0+1.5,a=>ed(a)-1.5,19.5,1,2);
 // колонны: первый ряд 11, второй 10, наружные два по 9; радиальные балки над ними
 for(let i=0;i<11;i++){const a=TH(i),p=row(k,a,0),q=pt(k,a,ed(a)-1.2);kol(m,...p,2,PI+k*a);if(i<10)kol(m,...row(k,a,.3),1,PI+k*a);m.set(M.STONE,S3);const l=hyp(q[0]-p[0],q[1]-p[1]);if(l>2)at(m,p[0],p[1],(q[0]-p[0])/l,(q[1]-p[1])/l,()=>m.box(-.5,KT+.02,.4,.5,16.62,l,'xXy',9))}
 for(let i=0;i<9;i++)for(const f of[.7,1])kol(m,...row(k,(23.6+5.1*i)*rad,f),0,PI+k*(23.6+5.1*i)*rad);
 along(IN,1.13,(x,z,nx,nz)=>mod(m,x,z,nx,nz),{a:.5});
 // балюстрада к площади: тумбы над колоннами, по восемь балясин, в цоколе водостоки
 const ped=i=>pt(k,TH(i),R0+1.1),nr=a=>[-k*sin(a),-cos(a)];
 for(let i=-1;i<11;i++){const a=TH(i),b=TH(i+1);if(i>=0){const n=nr(a);at(m,...ped(i),...n,()=>{m.set(M.STONE,S2);bx(m,-.56,.56,19.95,22.06,-.46,.2,'xXYZ',9)});ven(m,...ped(i),...n)}
  const a0=i<0?17.9*rad:a+.75/45,b0=min(b-.75/45,89*rad),n=i<0?4:i>9?5:8;for(let j=0;j<n;j++){const t=lerp(a0,b0,(j+.5)/n);at(m,...pt(k,t,R0+1.1),...nr(t),()=>{m.set(M.STONE,S2);m.T(0,19.95,-.13);lat(m,[[.15,0,.85],[.215,.45,1.08],[.085,1.08,.95],[.17,1.56,.9]],3,{a0:0,a1:PI})})}
  if(i>=0&&i<10){const t=(a+b)/2;at(m,...pt(k,t,R0+1.1),...nr(t),()=>{m.set(M.GLOSS,0x17191a);m.quad([-.62,18.86,.16],[1.24,0,0],[0,.4,0],9)})}}
 // водосточные трубы
 for(const[t,d]of[[21,1],[46.7,1]]){const a=(t-1.9)*rad,b=t*rad,P=(a,r,y)=>{const p=pt(k,a,r);return[p[0],y,p[1]]};m.set(M.TIN,[.56,.57,.55],.15);m.tube([P(a,R0+.35,17.9),P(a,R0+.62,17.2),P(b-.02,R0+.86,15.0),P(b-.02,R0+.92,14.2),P(b-.02,R0+.92,2)],.085,5)}
 // наружная дуга
 const OUT=arc(66.5,15.3,12,a=>far(k,a)-1.1),Wo=way(OUT,9);m.set(M.STONE,S1);band(m,Wo,[[.9,0,.9,F,M.CONCRETE,GR],...ANT0,...SIM,[.1,18.7,.1,20.1,M.STONE,S2]]);
 const Wb=way(OUT.slice().reverse(),9);band(m,Wb,[[.4,19.4,.4,20.1,M.STONE,S2],[.4,20.1,-.12,20.1,M.STONE,S2],[-.12,21.5,.45,21.5,M.STONE,S3],[.45,21.5,.45,21.98,M.STONE,S2],[.45,21.98,-.17,21.98,M.STONE,S2]]);band(m,Wo,[[.17,21.5,.17,21.98,M.STONE,S2]]);
 for(let i=0;i<10;i++){const a=(18.5+5.1*i)*rad,n=nr(a);if(i)at(m,...pt(k,a,far(k,a)-1.1),...n,()=>{m.set(M.STONE,S2);bx(m,-.56,.56,19.95,22.06,-.2,.46,'xXYzZ',9)});for(let j=0;j<8;j++){const t=a+(.8+(j+.5)*.41)/52.9;at(m,...pt(k,t,far(k,t)-1.1),...nr(t),()=>{const s=m.n;m.set(M.STONE,S2);for(const[w,y]of[[.14,20.1],[.19,20.5],[.08,21.1],[.14,21.5]])for(const e of[-1,1])m.v(e*w,y,.15,0,0,1,e*w,y);for(let q=0;q<3;q++)q4(m,s+q*2,s+q*2+1,s+q*2+3,s+q*2+2)})}}}
// ── портик: три ряда по шесть колонн, фронтон с «всевидящим оком», за ним стена с дверями ──
const UX=[-11.9,-7.14,-2.38,2.38,7.14,11.9],PV=-40.3,PW=12.72,ZW=-30.2;
function portico(m,R){for(const x of UX){kol(m,x,-39.7,2);kol(m,x,-36.13,1);kol(m,x,-32.79,1)}
 const P=[[-PW,-32.4],[-PW,PV],[PW,PV],[PW,-32.4]],W=way(P,3.6);band(m,W,ANT);band(m,W,[[1.0,KC,-.4,KC+.05,M.STONE,S2]]);
 along([P[1],P[2]],1.13,(x,z,nx,nz)=>mod(m,x,z,nx,nz));for(const i of[0,2])along([P[i],P[i+1]],1.13,(x,z,nx,nz)=>mod(m,x,z,nx,nz));for(const s of[-1,1])ven(m,s*11.7,PV,0,-1,.9);
 // потолок с балками, пол
 m.set(M.STONE,S3);m.box(-PW+.1,16.6,PV+.1,PW-.1,16.7,ZW,'y',3.2);for(const z of[-39.7,-36.13,-32.79])m.box(-PW+.1,KT,z-.6,PW-.1,16.6,z+.6,z<-39?'yZ':'yz',4.2);for(const x of UX)m.box(x-.55,KT+.02,-39.2,x+.55,16.6,ZW,'xXy',5);
 m.set(M.CONCRETE,GR);m.box(-13.4,F-.1,-41,13.4,F+.01,ZW,'Y',3.4);
 // фронтон: тимпан, наклонные карнизы с кронштейнами, кровля
 const AP=24.1,XE=13.84,tg=(AP-KC)/XE,yt=x=>AP-abs(x)*tg;m.push().T(0,0,PV).RY(PI);
 {m.set(M.STONE,S1);const s=m.n,n=12;for(let i=0;i<=n;i++){const x=lerp(-XE,XE,i/n);m.v(x,KC,.02,0,0,1,x,0);m.v(x,yt(x),.02,0,0,1,x,yt(x))}for(let i=0;i<n;i++)q4(m,s+i*2,s+i*2+2,s+i*2+3,s+i*2+1)}
 for(const s of[-1,1]){// сечение от края кровли вниз: [ниже края, вынос]
  const S=[[1.12,.06,.96,.2,S3],[.96,.2,.62,.2,S3],[.62,.2,.62,1.0,S3],[.62,1.0,.30,1.0,S1],[.30,1.0,0,1.12,S2]],ct=cos(Math.atan(tg)),sn=sin(Math.atan(tg));for(const[h0,z0,h1,z1,c]of S){m.set(M.STONE,c);const l=hyp((h0-h1)*ct,z1-z0),nz=(h0-h1)*ct/l,nn=-(z1-z0)/l,b=m.n,n=5;for(let i=0;i<=n;i++)for(const[h,z]of[[h0,z0],[h1,z1]]){const xe=(AP-h-KC)/tg,x=lerp(xe,0,i/n);m.v(s*x,AP-h-x*tg,z,s*nn*sn,nn*ct,nz,x/ct,h)}for(let i=0;i<n;i++)q4(m,b+i*2,b+i*2+2,b+i*2+3,b+i*2+1)}
  for(let i=0;i<11;i++){const x=.6+i*1.1;m.push().T(s*x,AP-.62-x*tg,0).RZ(-s*Math.atan(tg));m.set(M.STONE,S1);bx(m,-.21,.21,-.36,.02,.18,.86,'xXyZ',9);m.pop()}
  m.set(M.TIN,TR,.15);m.quad([0,AP,s>0?1.12:-7.28],[s*XE,KC-AP,0],[0,0,-s*8.4],5)}
 // око: треугольник в золотых лучах; солнце полное, боковые лучи длинные и чуть опущены.
 // Грани ровные и смотрят чуть вверх: на телефоне золото светится одним отражением неба, а плавная нормаль его гасит дочерна
 m.set(M.GOLD,GO);m.push().T(0,20.38,.05);for(let i=0;i<48;i++){const a=i/24*PI,C=cos(a),D=sin(a),e=i&1?.72:i%4?1:.86,l=e/hyp(C/6.1,D/(D>0?2.05:1.62)),w=.12+.03*(i%3),dr=x=>-.10*abs(x);for(const q of[1,-1]){const s=m.n,X=-q*D*.35,Y=q*C*.35+.36;m.v(C*.3-q*D*w,D*.3+q*C*w,0,X,Y,1,0,0);m.v(C*.55,D*.55+dr(C*.55),.12,X,Y,1,.5,0);m.v(C*l,D*l+dr(C*l),.04,X,Y,1,.5,l);q>0?tr(m,s,s+1,s+2):tr(m,s+1,s,s+2)}}
 m.fan([[-.66,-.42],[.66,-.42],[0,.70]],.2);m.set(M.GLOSS,0x3a2a16);m.fan([[-.26,-.08],[0,-.20],[.26,-.08],[0,.05]],.25);m.pop();m.pop();
 // стена за колоннами: пилястры, двери «Райские врата», окно, ниши со статуями, рельефы
 m.push().T(0,0,ZW).RY(PI);m.set(M.STONE,S1);bx(m,-14.2,14.2,F,16.7,-.2,0,'Z',3.2);for(const x of UX)pil(m,x,.62,0,F,KT,.42,0);
 m.set(M.STONE,S2);for(const s of[-1,1])bx(m,s*1.8-.18,s*1.8+.18,F,8.1,0,.26,'xXZ');bx(m,-1.98,1.98,7.75,9.0,0,.24,'xXyZ');bx(m,-2.2,2.2,9.0,9.35,0,.6,'xXyYZ');for(const s of[-1,1])bx(m,s*1.85-.15,s*1.85+.15,8.0,9.0,.2,.52,'xXyZ');
 m.set(M.TIN,BZ,.15);m.quad([-1.62,F,.1],[3.24,0,0],[0,5.95,0],3);m.set(M.TIN,[.21,.17,.125],.15);for(const s of[-1,1])for(let j=0;j<5;j++)m.quad([s*.82-.58,F+.3+j*1.13,.15],[1.16,0,0],[0,.92,0],9);
 m.set(M.GLOSS,0x14171a);m.quad([-1.1,10.5,.06],[2.2,0,0],[0,2.7,0],9);m.set(M.STONE,S2);for(const s of[-1,1])bx(m,s*1.22-.12,s*1.22+.12,10.3,13.4,0,.18,'xXZ');bx(m,-1.34,1.34,13.2,13.5,0,.2,'xXyYZ');m.set(M.TIN,BZ,.15);bx(m,-1.15,1.15,9.7,10.1,.1,.45,'xXYZ');m.fan([[-1.0,10.1],[1.0,10.1],[.55,10.75],[0,11.0],[-.55,10.75]],.3);
 for(const x of[-9.52,-4.76,4.76,9.52]){// ниша с раковиной, статуя, над ней рельеф и полоса орнамента
  const w=1.25,y0=3.65,ys=7.5,n=8,s=m.n;m.set(M.STONE,[.36,.33,.265]);for(let i=0;i<=n;i++){const a=PI*i/n,c=cos(a);m.v(x-c*w,y0,.03,-c*-.5,0,.8,i,0);m.v(x-c*w,ys,.03,-c*-.5,0,.8,i,1)}for(let i=0;i<n;i++)q4(m,s+i*2,s+i*2+2,s+i*2+3,s+i*2+1);m.set(M.STONE,S3);const v=m.n;m.v(x,ys,.02,0,.3,1,0,0);for(let i=0;i<=n;i++){const a=PI*i/n;m.v(x+cos(a)*w,ys+sin(a)*w,.04,-cos(a)*.4,-sin(a)*.4,.8,i,1)}for(let i=0;i<n;i++)tr(m,v,v+1+i,v+2+i);
  m.set(M.STONE,S2);bx(m,x-1.6,x+1.6,y0-.25,y0,0,.5,'xXyYZ');m.set(M.STONE,S1);bx(m,x-.35,x+.35,8.75,9.75,0,.25,'xXyYZ');
  m.set(M.TIN,[.14,.13,.105],.15);m.push().T(x,y0,.45);bx(m,-.5,.5,0,.3,-.4,.4,'xXYZ');lat(m,[[.46,.3],[.42,1.1],[.33,1.8],[.44,2.5],[.40,2.9],[.13,3.12],[.2,3.3],[.21,3.55],[.02,3.78]],8);m.tube([[.36,2.75,0],[.72,2.2,.15],[.95,2.45,.3]],.1,4);m.tube([[-.36,2.75,0],[-.62,2.05,.1],[-.35,1.7,.35]],.1,4);m.pop();
  rel(m,x-1.32,x+1.32,10.75,13.05,4,.04,R);m.set(M.STONE,[.44,.41,.34]);m.quad([x-1.2,13.85,.05],[2.4,0,0],[0,.65,0],9)}
 m.set(M.STONE,[.44,.41,.34]);m.quad([-1.15,13.85,.05],[2.3,0,0],[0,.65,0],9);m.pop()}
// ступени вокруг всей колоннады со стороны площади
function stairs(m){const a=k=>steps(18.44*rad,91*rad,15).map(a=>pt(k,a,R0)),P=[...a(-1).reverse(),[-13.8,-41.4],[13.8,-41.4],...a(1)],S=[];for(let i=0;i<6;i++){const d=2.1-i*.42,y=i*.3;S.push([d,y,d,y+.3,M.CONCRETE,GR],[d,y+.3,i<5?d-.42:-.7,y+.3,M.CONCRETE,GR])}band(m,way(P,5),S);
 // торцы ступеней у порталов
 m.set(M.CONCRETE,GR);for(const k of[-1,1])for(let i=0;i<6;i++){const p=pt(k,91*rad,R0-2.1+i*.42),q=pt(k,91*rad,R0+.7),s=m.n;for(const[v,y]of[[p,i*.3],[q,i*.3],[q,i*.3+.3],[p,i*.3+.3]])m.v(v[0],y,v[1],0,0,-1,v[0],y);q4(m,s,s+1,s+2,s+3)}}
// ── портал-проезд в конце крыла: k=1 к каналу, k=−1 к Казанской улице ──
function portal(m,k,R){const[A,B,C,D]=k>0?[[42.76,-81.36],[56.85,-80.76],[59.79,-52.80],[49.27,-52.85]]:[[-43.6,-80.07],[-59.4,-80.11],[-61.11,-53.46],[-51,-52.89]];
 const un=(a,b)=>{const l=hyp(b[0]-a[0],b[1]-a[1]);return[(b[0]-a[0])/l,(b[1]-a[1])/l,l]},go=(p,...v)=>{const o=[...p];for(const[d,l]of v){o[0]+=d[0]*l;o[1]+=d[1]*l}return o};
 const e=un(A,B),i=[-e[1]*k,e[0]*k],o=un(B,C),c=un(C,D),E=go(A,[i,6.2]),w=4.24,A1=go(A,[e,w]),A2=go(A1,[i,6.2]),B1=go(B,[e,-w]),G=[lerp(E[0],D[0]+k*1.0,.98),E[1]],dir=P=>k>0?P:P.slice().reverse();
 const stoy=P=>{const q=way(dir(P),4,1);band(m,q,[[.16,0,.16,F,M.CONCRETE,GR],[.16,F,0,F+.02,M.CONCRETE,GR],st(0,F,0,KT)])};
 stoy([A,A1,A2,E]);stoy([B1,B,go(B,[o,6.2]),go(B1,[o,6.2])]);stoy([go(C,[o,-6]),C,go(C,[c,3.6]),go(C,[c,3.6],[o,-6])]);const D1=go(D,[c,-2.4]);stoy([D1,D,go(D,[o,-5]),go(D1,[o,-5])]);
 for(const f of[1/3,2/3])kol(m,...go(B,[o,6.2+(o[2]-12.2)*f],[e,-1.0]),1);
 // пилястры: лицо к Невскому, бок к площади, откос дальнего устоя
 const kv=(a,b,X,q,L0)=>face(m,...dir([a,b]),l=>{for(const x of X(l))pil(m,x,.73,0,F,KT,.26,q);if(L0)for(const x of L0(l)){m.set(M.STONE,S2);bx(m,x-.42,x+.42,13.55,14.4,0,.1,'xXyYZ');m.set(M.STONE,S3);m.quad([x-.3,13.67,.13],[.6,0,0],[0,.6,0],9)}});
 kv(A,B,l=>[.76,w-.76,l-w+.76,l-.76],1,l=>[w/2,l-w/2]);kv(E,A,l=>[.76,l-.76],1);kv(go(B1,[o,6.2]),B1,l=>[.76,l-.76],1);
 // проём: низ архитрава, свод, пол
 const X=[...dir([go(E,[e,2.4]),E,A,B,C,D])],W=way(X,4);band(m,W,[...ANT,...SIM]);
 for(const[a,b,s]of[[A,B],[E,A],[B,C]])along(dir([a,b]),1.13,(x,z,nx,nz)=>mod(m,x,z,nx,nz));
 face(m,...dir([A,B]),l=>{m.set(M.STONE,S3);m.quad([w,KT,-1.6],[l-2*w,0,0],[0,0,1.6],4);m.quad([l-w,KT,-1.6],[2*w-l,0,0],[0,2.6,0],4)});
 {const q=m.n,ns=5,nj=10;m.set(M.STONE,S3);const a0=A2,a1=go(D1,[c,0]),b0=go(B1,[o,6.2]),b1=go(C,[c,3.6]);const L=j=>{const f=j/ns,p=[lerp(go(A1,[i,1.6])[0],a1[0],f),lerp(go(A1,[i,1.6])[1],a1[1],f)],r=[lerp(go(B1,[o,1.6])[0],b1[0],f),lerp(go(B1,[o,1.6])[1],b1[1],f)];return[p,r]};for(let j=0;j<=ns;j++){const[p,r]=L(j);for(let t=0;t<=nj;t++){const g=PI*t/nj,u=.5-.5*cos(g);m.v(lerp(p[0],r[0],u),KT+2.7*sin(g),lerp(p[1],r[1],u),e[0]*cos(g),-sin(g),e[1]*cos(g),j*3,t)}}for(let j=0;j<ns;j++)for(let t=0;t<nj;t++){const b=q+j*(nj+1)+t;q4(m,b,b+1,b+nj+2,b+nj+1)}
  m.quad([...[0,0,0]],[.001,0,0],[0,.001,0],9)}
 const flat=(P,y,up,mat,col,al)=>{m.set(mat,col,al??1);const s=m.n;for(const p of P)m.v(p[0],y,p[1],0,up,0,p[0],p[1]);for(let j=1;j<P.length-1;j++)tr(m,s,s+j,s+j+1)};
 flat([A,B,C,D,E],.03,1,M.PAVER,[.56,.55,.53]);flat([go(A2,[e,-1]),go(D1,[c,.2]),D,E],KT+.04,-1,M.STONE,S3);flat([B1,B,C,go(C,[c,3.6])],KT+.04,-1,M.STONE,S3);face(m,...dir([C,D]),l=>{m.set(M.STONE,S3);const a=k>0?2.4:3.6,b=k>0?l-3.6:l-2.4;m.quad([a,KT,-1.2],[b-a,0,0],[0,0,1.2],4);m.quad([b,KT,-1.2],[a-b,0,0],[0,2.7,0],4)});
 // аттик: цоколь, поле с рельефом, полочка, верхний пояс
 const T=[A,B,C,D,G,E],Q=way(dir(T),4.5,1);band(m,Q,[[.10,18.62,.10,19.95,M.STONE,S3],[.10,19.95,0,20.02,M.STONE,S1],[0,20.02,0,23.5,M.STONE,S2],[0,23.5,.26,23.62,M.STONE,S3],[.26,23.62,.26,23.86,M.STONE,S2],[.26,23.86,.04,23.92,M.STONE,S2],[.04,23.92,.04,24.74,M.STONE,S2],[.04,24.74,.1,24.74,M.TIN,TR,.15],[.1,24.74,.1,24.84,M.TIN,TR,.15]]);
 flat([G,E,A,B,C,D],24.84,1,M.TIN,TR,.15);
 face(m,...dir([A,B]),l=>rel(m,1.0,l-1.0,20.6,22.95,round(l*1.25),.03,R,{w:.2}));face(m,...dir([E,A]),l=>rel(m,1.1,l-1.1,20.6,22.95,5,.03,R,{w:.2}));for(const[p,q,f]of[[A,B,w*.42],[B,A,w*.42],[A,E,1.3],[A,E,4.9]]){const u=un(p,q),g=go(p,[u,f]),n=p===A&&q===E?[-e[0]*k,-e[1]*k]:[-i[0],-i[1]];ven(m,...g,...n,1.25)}}
// ── корпус: стены по контуру, окна за крылом, аттики, кровли ──
const BODY=[[-14.2,ZW],[14.2,ZW],[14.72,-16.6],[24.99,-16.72],[25.24,-8.22],[28.3,-6.64],[29.93,-4.67],[30.83,-2.16],[31.11,.58],[30.36,4.53],[29.56,5.66],[27.44,6.94],[24.81,7.53],[24.77,14.63],[16.05,14.69],[16.32,24.94],[11.54,25.11],[11.62,34.12],[-12.9,34.24],[-12.91,24.58],[-17.43,24.46],[-17.11,14.95],[-41.2,15.06],[-41.28,18.95],[-47.47,18.91],[-47.55,15.17],[-52.99,15.21],[-53.34,-15.22],[-46.99,-15.34],[-46.75,-19.72],[-41.74,-19.77],[-41.58,-15.84],[-14.95,-15.95]];
function korpus(m){const W=way(BODY,6,1);band(m,W,[st(0,0,0,9),st(0,9,0,17.4),[0,17.4,1.0,17.9,M.STONE,S3],[1.0,17.9,1.0,18.5,M.STONE,S1],[1.0,18.5,-.6,18.62,M.TIN,TR,.15]]);
 // северная стена за крыльями: два яруса окон между пилястрами
 for(const[a,b,X]of[[[-41.58,-15.84],[-14.95,-15.95],[5.65,10.45,15.25,20.05,24.6]],[[14.72,-16.6],[24.99,-16.72],[2.8,7.6]]])face(m,a,b,l=>{for(const x of X){okno(m,x,1.15,2.9,8.1,0,{h:[.33,.66]});okno(m,x,1.15,10.3,14.1,0);m.set(M.STONE,S2);bx(m,x-1.7,x+1.7,8.6,9.0,0,.4,'xXyYZ');pil(m,min(l-.7,x+2.4),.62,0,F-.8,KT,.34,0)}pil(m,X[0]-2.4>.7?X[0]-2.4:.7,.62,0,F-.8,KT,.34,0)});
 // аттики: [x0,x1,z0,z1,низ,полка,верх]
 for(const[x0,x1,z0,z1,y0,y1,y2]of[[-12.9,12.9,-33.1,-15,18.4,24.5,25.85],[-20.5,16.6,-15.5,14.4,18.4,25.2,26.55],[-40.6,-20.5,-15,14.2,18.4,24.0,25.2],[16.6,24.4,-15.8,13.8,18.4,24.2,25.45],[-11.6,10.8,14.4,31,18.4,24.5,25.85]]){const V=way([[x0,z0],[x1,z0],[x1,z1],[x0,z1]],4.3,1);band(m,V,[[0,y0,0,y1,M.STONE,S2],[0,y1,.3,y1+.1,M.STONE,S3],[.3,y1+.1,.3,y1+.34,M.STONE,S2],[.3,y1+.34,.02,y1+.42,M.STONE,S2],[.02,y1+.42,.02,y2,M.STONE,S2],[.02,y2,.1,y2,M.TIN,TR,.15],[.1,y2,.1,y2+.1,M.TIN,TR,.15],[.1,y2+.1,-.5,y2+.12,M.TIN,TR,.15]]);
  // низкая кровля шатром
  const h=.5,cx=(x0+x1)/2,cz=(z0+z1)/2,b=min(x1-x0,z1-z0)/2,P=x1-x0>z1-z0?[[x0+b,cz],[x1-b,cz]]:[[cx,z0+b],[cx,z1-b]],K=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];m.set(M.TIN,TR,.15);for(let i=0;i<4;i++){const a=K[i],c=K[(i+1)%4],nr=p=>hyp(p[0]-a[0],p[1]-a[1]),near=p=>P.slice().sort((u,v)=>hyp(u[0]-p[0],u[1]-p[1])-hyp(v[0]-p[0],v[1]-p[1]))[0],u=near(a),v=near(c),l=hyp(c[0]-a[0],c[1]-a[1]),nx=(c[1]-a[1])/l,nz=-(c[0]-a[0])/l,s=m.n;for(const[p,y]of[[a,y2+.08],[c,y2+.08],[v,y2+h],[u,y2+h]])m.v(p[0],y,p[1],nx*.16,1,nz*.16,p[0],p[1]);q4(m,s,s+1,s+2,s+3)}}
 // поля на лицевом аттике
 m.push().T(0,0,-33.1).RY(PI);m.set(M.STONE,S1);for(const[a,b,c,d]of[[-12.1,12.1,23.5,23.66],[-12.1,-11.94,19,23.5],[11.94,12.1,19,23.5]])bx(m,a,b,c,d,0,.1,'xXyYZ',6);m.pop();
 // западный фронтон и апсида — только крыши, чтобы сверху не было дыр
 const cap=(P,y,h)=>{m.set(M.TIN,TR,.15);const cx=P.reduce((a,p)=>a+p[0],0)/P.length,cz=P.reduce((a,p)=>a+p[1],0)/P.length,s=m.n;m.v(cx,y+h,cz,0,1,0,0,0);for(const p of P)m.v(p[0],y,p[1],(p[0]-cx)*.03,1,(p[1]-cz)*.03,p[0],p[1]);for(let i=0;i<P.length;i++)tr(m,s,s+1+i,s+1+(i+1)%P.length)};
 cap([[-53.4,-15.3],[-40,-15.3],[-40,15.3],[-53.4,15.3]],18.6,3.4);cap(BODY.slice(3,14),18.6,3);cap([[-14.4,-31],[14.4,-31],[14.8,-15],[-14.8,-15]],18.62,.1);cap([[-17.4,14],[16.3,14],[16.3,25],[-17.4,25]],18.6,.1);cap([[-13,24],[11.6,24],[11.6,34.2],[-13,34.2]],18.6,2)}
// ── барабан и купол ──
function kupol(m){const n=48;m.set(M.TIN,TR,.15);lat(m,[[13.4,26.4],[11.1,28.2]],24);m.set(M.STONE,S1);lat(m,[[10.8,28.1],[10.8,29.3]],24);m.set(M.TIN,[.215,.23,.22],.15);rings(m,[[10.78,29.2],[10.62,30.35],[10.2,30.4]],32);m.set(M.STONE,S1);rings(m,[[10.4,30.4],[10.4,30.75],[9.5,30.8]],n);
 m.set(M.STONE,DR);lat(m,[[9.55,30.8,.9],[9.55,33.3],[9.55,38.2],[9.55,40.4,.85]],n);
 const sp=(i,r,fn)=>{const a=i*PI/8;m.push().T(sin(a)*r,0,-cos(a)*r).RY(PI-a);fn();m.pop()},// i-й из шестнадцати, лицом наружу; 0 — на север
  FR=[-5,-4,-3,-2,-1,0,1,2,3,4,5];// с южной стороны только гладкие стены
 for(const i of FR){sp(i,9.44,()=>{m.set(M.STONE,S3);bx(m,-1.32,1.32,33.0,33.3,0,.36,'xXyYZ',9);bx(m,-1.32,1.32,38.4,38.7,0,.4,'xXyYZ',9);okno(m,0,.98,33.4,37.8,.03,{c:DR,f:.2,g:0x6e7b88,p:[.70,.72,.71],h:[.36,.7]});m.set(M.STONE,S2);bx(m,-.2,.2,37.7,38.35,.1,.42,'xXyYZ',9);m.set(M.STONE,[.36,.32,.25]);m.quad([-1.05,38.95,.17],[2.1,0,0],[0,.6,0],9)});
  if(i<5)sp(i+.5,9.45,()=>{m.set(M.STONE,S1);bx(m,-.72,.72,30.78,31.25,0,.78,'xXYZ',9);bx(m,-.56,.56,31.25,39.0,0,.6,'xXZ',2.8);m.set(M.STONE,S3);bx(m,-.60,.60,39.0,39.6,0,.66,'xXyZ',9);m.set(M.STONE,S1);bx(m,-.74,.74,39.6,40.1,0,.82,'xXyZ',9);bx(m,-.82,.82,40.1,40.42,0,.92,'xXyZ',9)})}
 // карниз, парапет
 m.set(M.STONE,S1);rings(m,[[9.4,40.38],[9.98,40.42],[9.98,40.85],[10.1,40.9],[10.1,41.55,.9]],n);m.set(M.STONE,S3);rings(m,[[10.1,41.55],[10.45,41.78],[10.95,41.95]],n);m.set(M.STONE,S1);rings(m,[[10.95,41.95],[11.0,42.25],[11.18,42.55]],n);m.set(M.TIN,TR,.15);rings(m,[[11.18,42.55],[10.6,42.68]],n);m.set(M.STONE,S2);rings(m,[[10.55,42.6],[10.55,43.85],[9.4,43.95]],n);
 // ярус круглых окон: у каждого свой наличник с фронтончиком, между ними медь
 m.set(M.TIN,CD,.15);lat(m,[[9.5,43.8],[9.35,45.6],[9.02,47.8]],n);
 for(const i of FR)sp(i,9.1,()=>{const z=1.22;m.set(M.STONE,DR);bx(m,-1.3,1.3,43.9,46.6,-.4,z-.22,'xXZ',3);m.set(M.STONE,S1);for(const s of[-1,1]){bx(m,s*1.12-.24,s*1.12+.24,43.9,44.5,z-.24,z+.12,'xXYZ',9);bx(m,s*1.12-.2,s*1.12+.2,44.5,46.0,z-.24,z,'xXZ',9);bx(m,s*1.12-.27,s*1.12+.27,45.9,46.6,z-.24,z+.16,'xXyZ',9)}
  const q=m.n;for(let j=0;j<=10;j++){const a=j/5*PI,C=cos(a),D=sin(a);for(const r of[.62,.86])m.v(C*r,45.6+D*r,z-.14,C*(r-.74)*4,D*(r-.74)*4,1,C*r,D*r)}for(let j=0;j<10;j++)q4(m,q+j*2,q+j*2+1,q+j*2+3,q+j*2+2);m.set(M.GLOSS,0x596672);m.fan(Array.from({length:10},(_,j)=>[cos(j/5*PI)*.65,45.6+sin(j/5*PI)*.65]),z-.17);
  m.set(M.STONE,S1);bx(m,-1.62,1.62,46.6,46.88,-.4,z+.34,'xXyZ',9);m.fan([[-1.62,46.88],[1.62,46.88],[0,47.72]],z+.2);m.set(M.TIN,CD,.15);for(const s of[-1,1]){const b=m.n;for(const[x,y,q]of[[1.72,46.86,z+.42],[0,47.84,z+.42],[0,47.84,-1.2],[1.72,46.86,-.8]])m.v(s*x,y,q,s*.45,.9,0,x,q);q4(m,b,b+1,b+2,b+3)}});
 // медный купол: пары широких рёбер над пилястрами, слуховые окошки
 const PR=[[9.15,46.4],[9.02,47.8],[8.72,49.1],[8.2,50.7],[7.52,52.3],[6.6,53.8],[5.4,55.05],[4.0,56.05],[2.5,56.85]];m.set(M.TIN,CU,.15);lat(m,PR.slice(1),n);
 m.set(M.TIN,CD,.15);for(let i=-6;i<6;i++)for(const s of[-1,1]){const a=(i+.5)*PI/8,b=m.n;for(let j=0;j<PR.length;j++){const[r,y]=PR[j],p=PR[max(0,j-1)],q=PR[min(PR.length-1,j+1)],l=hyp(q[0]-p[0],q[1]-p[1]),nr=(q[1]-p[1])/l,ny=(p[0]-q[0])/l,g=s*r*.066,w=r*.036;for(const[x,h,t]of[[g-w,0,-1],[g-w*.8,.17,-.5],[g+w*.8,.17,.5],[g+w,0,1]]){const R_=r+nr*h,Y=y+ny*h,S=sin(a),C=-cos(a),tx=cos(a),tz=sin(a);m.v(S*R_+tx*x,Y,C*R_+tz*x,S*nr+tx*t,ny,C*nr+tz*t,x,y)}}for(let j=0;j<PR.length-1;j++)for(let e=0;e<3;e++){const o=b+j*4+e;q4(m,o,o+1,o+5,o+4)}}
 for(const i of FR)sp(i,8.35,()=>{m.set(M.TIN,[.10,.15,.13],.15);bx(m,-.22,.22,50.05,50.5,-.4,.42,'xXYZ',9)});
 // фонарик-луковица, шар, крест: перекладины смотрят на север и юг, с Невского он почти ребром
 const k=j=>j&1?.72:1.08;m.set(M.TIN,CU,.15);lat(m,[[2.75,56.7],[2.62,57.25],[2.4,57.9],[2.05,58.6],[1.72,59.35]],32,{k,r:j=>j&1?.93:1});rings(m,[[1.72,59.3],[1.95,59.45],[1.95,59.85],[1.56,60.0],[1.56,60.75],[1.86,60.9],[1.86,61.3],[1.6,61.45],[.42,62.6]],20);
 m.set(M.GOLD,GO);/* шар гранёный, по той же причине, что и лучи */for(let i=0;i<6;i++)for(let j=0;j<12;j++){const P=(i,j)=>{const a=(i/6-.5)*PI,b=j*PI/6;return[cos(a)*sin(b),sin(a),cos(a)*cos(b)]},n=P(i+.5,j+.5),s=m.n;for(const[a,b]of[[i,j],[i,j+1],[i+1,j+1],[i+1,j]]){const q=P(a,b);m.v(q[0]*1.16,63.65+q[1]*1.16,q[2]*1.16,...n,a,b)}if(i)tr(m,s,s+1,s+2);if(i<5)tr(m,s,s+2,s+3)}bx(m,-.11,.11,64.7,71.5,-.17,.17,'xXYzZ',9);bx(m,-.1,.1,69.15,69.5,-1.35,1.35,'xXyYzZ',9);bx(m,-.1,.1,70.3,70.55,-.6,.6,'xXyYzZ',9);m.push().T(0,66.3,0).RX(.42);bx(m,-.1,.1,-.14,.14,-.75,.75,'xXyYzZ',9);m.pop()}
// Кусками, каждый стоит особняком: телефон рисует сначала то, что дальше 150 м, а поверх него ближнее, и общий кусок стены с барабаном закрывал бы собственные пилястры
export function kazan(m){const R=rng(1811),kus=(...F)=>{m.begin('Казанский','cen');m.push().T(CX+1243.76,0,243.39).RY(-.3002);for(const f of F)f();m.pop();m.end()};
 kus(()=>stairs(m),()=>portico(m,R));for(const k of[-1,1])kus(()=>wing(m,k),()=>portal(m,k,R));kus(()=>korpus(m));kus(()=>kupol(m))}
