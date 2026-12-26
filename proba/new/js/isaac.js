// ─── Исаакиевский собор. Размеры сняты с фотографий и панорам (как именно — tools/src/README.md). ───
// Свои оси: x на восток, z на юг, к скверу; y от мостовой. Сквер и площадь вокруг — в isaac_sq.js
import {M,rng,hex,mixc,lerp} from './mesh.js';
import {CX} from './center_def.js';
import {ISA,ST} from './isaac_def.js';
import {statue} from './isaac_stat.js';
const {PI,sin,cos,abs,max,min,sqrt,floor,round,hypot:hyp}=Math;
// мрамор светлый, синеватый и закопчённый; красный гранит; бронза под навесом и на дожде; медная кровля; позолота
const WL=[.95,.93,.895],WB=[.71,.75,.79],WD=[.46,.45,.43],LW=[.98,.97,.945],RG=[.76,.525,.475],RP=[.74,.535,.475],BK=[.235,.23,.215];
const CU=[.36,.50,.43],GO=0xf0b64a,DKC=mixc(WD,BK,.35),MGC=mixc(WL,WD,.35),FRC=[.79,.565,.515],BB=[.165,.20,.18],BC=[.195,.22,.20],
 // скульптура: на дожде зелёная, под карнизом почти чёрная
 GRN={c0:[.085,.12,.105],c1:[.36,.54,.46]},GRL={c0:[.10,.14,.12],c1:[.37,.52,.45]},TMP={c0:[.045,.05,.043],c1:[.35,.43,.385]},BRZ={c0:[.06,.066,.055],c1:[.36,.41,.35]};
// ── стены ──
const pc=(m,a,b,c,d,z)=>{const s=m.n,e=.002;m.v(a-e,c-e,z,0,0,1,a,c);m.v(b+e,c-e,z,0,0,1,b,c);m.v(a-e,d+e,z,0,0,1,a,d);m.v(b+e,d+e,z,0,0,1,b,d);m.tri(s,s+1,s+3);m.tri(s,s+3,s+2)};
const sub=(r,H)=>{let L=[r];for(const h of H){const N=[];for(const q of L){const[a,b,c,d]=q,x0=max(a,h[0]),x1=min(b,h[1]),y0=max(c,h[2]),y1=min(d,h[3]);if(x0>=x1-1e-4||y0>=y1-1e-4){N.push(q);continue}if(a<x0-.01)N.push([a,x0,c,d]);if(b>x1+.01)N.push([x1,b,c,d]);if(c<y0-.01)N.push([x0,x1,c,y0]);if(d>y1+.01)N.push([x0,x1,y1,d])}L=N}return L};
// кладка: у каждого блока свой оттенок, часть блоков синеватые, под карнизом копоть. H — вырезы [x0,x1,y0,y1]
let BL=2.05,BH=.92;function blk(m,R,x0,x1,y0,y1,z,H=[],o={}){const nr=max(1,round((y1-y0)/(o.h??BH))),dy=(y1-y0)/nr,bl=o.l??BL;m.set(M.CONCRETE,WL);for(let j=0;j<nr;j++){const a=y0+j*dy,b=a+dy;let x=x0-(j&1?bl*.55:.05)-R()*.4;const so=(o.so??.0)+.30*max(0,1-(y1-b)/1.8)*(o.top??1);while(x<x1-.02){const w=bl*(.72+R()*.6),p=max(x,x0),q=min(x+w,x1);x+=w;const r=R(),g=.90+R()*.12,t=R();if(q-p<.02)continue;let c=r<.17?mixc(WL,WB,.55+t*.45):r<.23?mixc(WL,WD,.35+t*.3):WL;c=mixc(c,WD,min(.9,so*(.5+t)));m.c=c.map(v=>v*g);for(const[e,f,u,v]of sub([p,q,a,b],H))pc(m,e,f,u,v,z)}}}
// стена поперёк: стоит на x, смотрит по dir (+1 вправо, −1 влево), тянется по z
const wx=(m,x,dir,fn)=>{m.push().T(x,0,0).RY(dir*PI/2);fn((a,b)=>dir>0?[-b,-a]:[a,b]);m.pop()};
const bx=(m,x0,x1,y0,y1,z0,z1,f='xXyYZ',t=4)=>m.box(x0,y0,z0,x1,y1,z1,f,t);
// кольцо вокруг здания: r идёт так, что (dz,−dx) смотрит наружу
export function offs(r,d,open){const n=r.length,o=[];for(let i=0;i<n;i++){const p=r[(i-1+n)%n],q=r[i],s=r[(i+1)%n];let a=[q[1]-p[1],-(q[0]-p[0])],b=[s[1]-q[1],-(s[0]-q[0])];if(open&&!i)a=b;if(open&&i===n-1)b=a;const la=hyp(...a)||1,lb=hyp(...b)||1;a=[a[0]/la,a[1]/la];b=[b[0]/lb,b[1]/lb];const k=d/max(.45,1+a[0]*b[0]+a[1]*b[1]);o.push([q[0]+(a[0]+b[0])*k,q[1]+(a[1]+b[1])*k])}return o}
// профиль вдоль кольца: S = [[вынос,высота, вынос,высота, материал,цвет,альфа],…]
export function ring(m,r,S,t=5.6,open){const O={},of=d=>O[d]??=offs(r,d,open);for(const[d0,y0,d1,y1,mat,c,al]of S){m.set(mat,c,al??1);const A=of(d0),B=of(d1),pl=hyp(d1-d0,y1-y0)||1,nd=(y1-y0)/pl,ny=-(d1-d0)/pl;for(let i=0;i<r.length-(open?1:0);i++){const j=(i+1)%r.length,a=A[i],b=A[j],p=B[i],q=B[j],L=hyp(r[j][0]-r[i][0],r[j][1]-r[i][1]);if(L<.02)continue;const ox=(r[j][1]-r[i][1])/L,oz=-(r[j][0]-r[i][0])/L,n=max(1,round(L/t)),s=m.n;for(let k=0;k<=n;k++){const e=k/n;m.v(lerp(a[0],b[0],e),y0,lerp(a[1],b[1],e),ox*nd,ny,oz*nd,L*e,0);m.v(lerp(p[0],q[0],e),y1,lerp(p[1],q[1],e),ox*nd,ny,oz*nd,L*e,pl)}for(let k=0;k<n;k++){const e=s+k*2;m.tri(e+2,e,e+1);m.tri(e+2,e+1,e+3)}}}}
// сухарики: белые кубики под карнизом, восемь вершин на каждый
function cube(m,o,u,v,w){const s=m.n;for(let k=0;k<8;k++){const a=k&1,b=k>>1&1,c=k>>2&1,n=[0,1,2].map(i=>u[i]*(a-.5)/hyp(...u)+v[i]*(b-.5)/hyp(...v)+w[i]*(c-.35)/hyp(...w)*1.6);m.v(o[0]+u[0]*a+v[0]*b+w[0]*c,o[1]+u[1]*a+v[1]*b+w[1]*c,o[2]+u[2]*a+v[2]*b+w[2]*c,...n,a*.4,b*.4)}
 for(const[a,b,c,d]of[[4,5,7,6],[0,4,6,2],[5,1,3,7],[0,1,5,4]]){m.tri(s+a,s+b,s+c);m.tri(s+a,s+c,s+d)}}
export function dent(m,r,d0,d1,y0,y1,w,st,c=LW,open){m.set(M.CONCRETE,c);const A=offs(r,d0,open);for(let i=0;i<r.length-(open?1:0);i++){const a=A[i],b=A[(i+1)%r.length],L=hyp(b[0]-a[0],b[1]-a[1]);if(L<st)continue;const e=[(b[0]-a[0])/L,(b[1]-a[1])/L],n=max(1,round(L/st)),q=L/n;for(let k=0;k<n;k++){const t=(k+.5)*q+w/2;cube(m,[a[0]+e[0]*t,y0,a[1]+e[1]*t],[-e[0]*w,0,-e[1]*w],[0,y1-y0,0],[e[1]*(d1-d0),0,-e[0]*(d1-d0)])}}}
// ── ордер ──
const lat=(m,p,s,a0,a1)=>{for(let i=0;i<p.length-1;i++)m.lathe([p[i],p[i+1]],s,a0,a1)};
// коринфская капитель: R — верх стержня, H — высота; q — подробность; hz — только перед (для пилястр)
export function capit(m,R,H,q=1,front=0){const c0=m.c,hi=c0.map(v=>min(1,v*1.25)),lo=c0.map(v=>v*.62);m.c=lo;m.lathe([[R*1.02,0],[R*1.13,H*.03],[R*1.02,H*.07],[R*1.0,H*.55],[R*1.14,H*.79],[R*1.28,H*.885]],q?12:8);
 const leaf=(a,y0,h,r1,w)=>{const cs=cos(a),sn=sin(a);if(front&&sn<-.2)return;const P=q?[[1.02,0,.92],[1.10,.62,1],[1.24,.95,.72],[r1+.04,.84,.18]]:[[1.02,0,.95],[1.12,.72,1],[r1,.86,.3]],s=m.n;P.forEach(([r,y,k],i)=>{const b=P[max(0,i-1)],d=P[min(P.length-1,i+1)],ny=-(d[0]-b[0])*R,nr=(d[1]-b[1])*h;for(let j=-1;j<=1;j++){const ww=j*w*k*R,rr=(r+(j?-.05:.03))*R,l=hyp(ny,nr)||1;m.c=j?mixc(lo,c0,.35+.5*y):hi;const A=nr/l,B=ny/l;m.v(cs*rr-sn*ww,y0+y*h,sn*rr+cs*ww,cs*A-sn*j*.55,B,sn*A+cs*j*.55,ww,y*h)}});for(let i=0;i<P.length-1;i++)for(let j=0;j<2;j++){const k=s+i*3+j;m.tri(k,k+3,k+4);m.tri(k,k+4,k+1)}};
 if(q)for(let i=0;i<8;i++)leaf(i*PI/4+PI/8,H*.06,H*.36,1.36,.36);for(let i=0;i<8;i++)leaf(i*PI/4,H*(q?.10:.06),H*.60,1.46,q?.34:.40);
 for(let i=0;i<4;i++){const a=PI/4+i*PI/2,cs=cos(a),sn=sin(a);if(front&&sn<0)continue;m.c=c0;const V=[[1.05,.58],[1.24,.80],[1.60,.87],[1.76,.76],[1.60,.68]].map(([r,y])=>[cs*r*R,y*H,sn*r*R]);m.tube(q?V:V.slice(1,4),t=>R*(.13-.03*t),q?5:4)}
 const an=[-.72,-.27,.27,.72],rd=[1.80,1.36,1.36,1.80];m.c=c0;for(let i=0;i<4;i++){const p=an.map((d,k)=>{const a=i*PI/2+d;return[cos(a)*rd[k]*R,sin(a)*rd[k]*R,cos(i*PI/2+d*.2),sin(i*PI/2+d*.2)]});if(front&&i===3)continue;let s=m.n;for(const[x,z,nx,nz]of p){m.v(x,H*.885,z,nx,-.25,nz,0,0);m.v(x*1.04,H,z*1.04,nx,.1,nz,0,H*.1)}for(let k=0;k<3;k++){const e=s+k*2;m.tri(e+2,e,e+1);m.tri(e+2,e+1,e+3)}s=m.n;for(const[x,z]of p)m.v(x,H*.885,z,0,-1,0,x,z);m.v(0,H*.885,0,0,-1,0,0,0);for(let k=0;k<3;k++)m.tri(s+k,s+k+1,s+4);
  const a=i*PI/2+PI/4,e=[cos(a),sin(a)],u=[p[3][0],p[3][1]],w=[cos(a+.065)*1.8*R,sin(a+.065)*1.8*R];s=m.n;for(const[x,z]of[u,w])for(const[y,k]of[[H*.885,1],[H,1.04]])m.v(x*k,y,z*k,e[0],0,e[1],0,y);m.tri(s+2,s,s+1);m.tri(s+2,s+1,s+3)}m.c=c0}
// большая колонна портика: бронзовая база, гранитный монолит, бронзовая капитель; Y — пол портика
const Y=2.4,YB=3.3,YC=17.3,YA=19.5;
function column(m,x,z,q){m.push().T(x,Y,z);m.set(M.TIN,BB,.15);m.lathe([[1.36,0],[1.36,.17],[1.27,.19],[1.32,.30],[1.20,.42],[1.06,.50],[1.05,.58],[1.12,.67],[1.05,.77],[.97,.83],[.94,.92]],q?20:14);m.set(M.STONE,RG);m.lathe([[.955,YB-Y],[.93,YB-Y+.25],[.925,YB-Y+4.6],[.885,YB-Y+9.4],[.805,YC-Y-.15],[.845,YC-Y]],q?20:14);m.T(0,YC-Y,0);m.set(M.TIN,BC,.15);capit(m,.80,YA-YC,q);m.pop()}
// малая гранитная колонка: r — низ, h — вся высота вместе с базой и капителью
function colon(m,x,y,z,r,h,q=0,kb=.055,kc=.13){m.push().T(x,y,z);const n=q?10:8;m.set(M.TIN,BB,.15);m.lathe([[r*1.42,0],[r*1.42,h*kb*.35],[r*1.22,h*kb*.6],[r*1.03,h*kb]],n);m.set(M.STONE,RG);m.lathe([[r,h*kb],[r*.98,h*.4],[r*.87,h*(1-kc)]],n);m.T(0,h*(1-kc),0);m.set(M.TIN,BC,.15);if(q>1)capit(m,r*.87,h*kc,0);else{m.lathe([[r*.96,0],[r*1.14,h*kc*.42],[r*1.0,h*kc*.48],[r*1.36,h*kc*.88]],8);const e=r*1.28;m.box(-e,h*kc*.86,-e,e,h*kc,e,'xXyzZ',9)}m.pop()}
// пилястра с каннелюрами: x — ось, w — полуширина, z — плоскость стены
function pil(m,x,w,z,q=1,y0=Y,y1=YA,d=.32){const yb=y0+.9,yc=y1-2.2;m.set(M.TIN,BB,.15);for(const[a,b,e]of[[0,.22,.26],[.22,.5,.18],[.5,.62,.1],[.62,.9,.14]])bx(m,x-w-e,x+w+e,y0+a,y0+b,z,z+d+e,'xXYZ');m.set(M.CONCRETE,mixc(WL,WD,.18));bx(m,x-w,x+w,yb,yc,z,z+d,'xXZ',4.6);const n=q?7:5,s=2*w/(n+.5);m.set(M.CONCRETE,mixc(WL,WD,.72));for(let i=0;i<n;i++){const c=x-w+s*(i+.75);m.quad([c-s*.27,yb+.35,z+d+.012],[s*.54,0,0],[0,yc-yb-.7,0],5)}m.push().T(x,yc,z+d*.35);m.set(M.TIN,BC,.15);const a=.82;m.mul([w/a*1.0,0,0,0,1,0,0,0,.42]);capit(m,a,y1-yc,0,1);m.pop()}
// ── проёмы ──
// арочное окно или ниша в плоскости z: пазухи, откосы, стекло, переплёт. Для blk вырез — [cx−w,cx+w,y0,ys+w]
function arch(m,cx,w,y0,ys,z,dep,o={}){const n=o.n??10,A=[];for(let i=0;i<=n;i++){const a=PI*i/n;A.push([cos(a),sin(a)])}let s=m.n;m.set(M.CONCRETE,o.c??WL);for(const[c,d]of A){m.v(cx+c*w,ys+d*w,z,0,0,1,c*w,d*w);m.v(cx+c*w,ys+w+.002,z,0,0,1,c*w,w)}for(let i=0;i<n;i++){const e=s+i*2;m.tri(e+2,e,e+1);m.tri(e+2,e+1,e+3)}
 m.set(M.CONCRETE,o.j??mixc(WL,WD,.3));const Q=[[w,y0,-1,0],[w,ys,-1,0],...A.map(([c,d])=>[c*w,ys+d*w,-c,-d]),[-w,ys,1,0],[-w,y0,1,0]];s=m.n;Q.forEach(([x,y,nx,ny])=>{m.v(cx+x,y,z,nx,ny,0,0,y);m.v(cx+x,y,z-dep,nx,ny,0,dep,y)});for(let i=0;i<Q.length-1;i++){const e=s+i*2;m.tri(e,e+2,e+3);m.tri(e,e+3,e+1)}m.quad([cx-w,y0,z],[2*w,0,0],[0,0,-dep],4);
 if(o.f){// наличник-архивольт
  const f=o.f,h=o.fh??.12;m.set(M.CONCRETE,o.fc??mixc(WL,WD,.25));const K=[[1,y0],[1,ys],...A.map(([c,d])=>[c,ys+d*w,d]),[-1,ys],[-1,y0]].map(([c,y,d])=>d===undefined?[c*w,y,c*(w+f),y,c,0]:[c*w,y,c*(w+f),ys+d*(w+f),c,d]);s=m.n;for(const[x,y,X,Y1]of K){m.v(cx+x,y,z+h,0,0,1,x,y);m.v(cx+X,Y1,z+h,0,0,1,X,Y1)}for(let i=0;i<K.length-1;i++){const e=s+i*2;m.tri(e+2,e,e+1);m.tri(e+2,e+1,e+3)}s=m.n;for(const[,,X,Y1,nx,ny]of K){m.v(cx+X,Y1,z+h,nx,ny,0,0,Y1);m.v(cx+X,Y1,z,nx,ny,0,h,Y1)}for(let i=0;i<K.length-1;i++){const e=s+i*2;m.tri(e+2,e,e+1);m.tri(e+2,e+1,e+3)}}
 if(o.g===0)return;const zg=z-dep+.01;m.set(o.g??M.GLOSS,o.gc??0x20272b,o.ga??1);if((y1=>y1>0)(ys-y0))m.quad([cx-w,y0,zg],[2*w,0,0],[0,ys-y0,0],3);s=m.n;m.v(cx,ys,zg,0,0,1,cx,ys);for(const[c,d]of A)m.v(cx+c*w,ys+d*w,zg,0,0,1,cx+c*w,ys+d*w);for(let i=0;i<n;i++)m.tri(s,s+1+i,s+2+i);
 // переплёт
 const zm=zg+.05,b=o.b??.045;m.set(M.METAL,o.mc??0x15181a);const L=(x0,y0,x1,y1)=>{const l=hyp(x1-x0,y1-y0),nx=-(y1-y0)/l*b,ny=(x1-x0)/l*b;m.quad([cx+x0-nx,y0-ny,zm],[x1-x0,y1-y0,0],[nx*2,ny*2,0],9)};const nv=o.nv??3,nh=o.nh??7;for(let i=1;i<nv;i++){const x=-w+2*w*i/nv;L(x,y0,x,ys)}for(let i=0;i<=nh;i++){const y=lerp(y0+.05,ys,i/nh);L(-w,y,w,y)}
 if(o.fan!==0){const r=w*.5;let p=null;for(let i=0;i<=6;i++){const a=PI*i/6,q=[cos(a)*r,ys+sin(a)*r];if(p)L(q[0],q[1],p[0],p[1]);p=q}for(let i=1;i<5;i++){const a=PI*i/5;L(cos(a)*r,ys+sin(a)*r,cos(a)*w,ys+sin(a)*w)}}}
// ── надписи: буквы штрихами, накладные золочёные ──
export const GL={'А':[0,0,3,9,3,9,6,0,1,3,5,3],'Б':[0,0,0,9,0,9,5,9,0,5,4,5,4,5,5,3.5,5,3.5,5,1.5,5,1.5,4,0,4,0,0,0],'В':[0,0,0,9,0,9,3.6,9,3.6,9,4.6,7.6,4.6,7.6,4.2,5.4,4.2,5.4,0,5,4,5,5,3.4,5,3.4,5,1.4,5,1.4,4,0,4,0,0,0],'Г':[0,0,0,9,0,9,5,9],'Д':[1,0,2.6,9,2.6,9,5,9,5,9,5,0,0,0,6,0,0,0,0,-1.4,6,0,6,-1.4],'Е':[0,0,0,9,0,9,5,9,0,4.8,4,4.8,0,0,5,0],'З':[0,8,2,9,2,9,4,9,4,9,5,7.5,5,7.5,4,5,4,5,2,5,4,5,5,3,5,3,4.4,.8,4.4,.8,2,0,2,0,0,1],'И':[0,9,0,0,0,0,5,9,5,9,5,0],'Й':[0,9,0,0,0,0,5,9,5,9,5,0,1.5,11,3.5,11],'К':[0,0,0,9,0,4.5,5,9,1.6,5.8,5,0],'Л':[0,0,2.8,9,2.8,9,5.6,0],'М':[0,0,.8,9,.8,9,3.4,2,3.4,2,6,9,6,9,6.8,0],'Н':[0,0,0,9,5,0,5,9,0,4.6,5,4.6],'О':[1.2,0,0,2,0,2,0,7,0,7,1.2,9,1.2,9,4,9,4,9,5.2,7,5.2,7,5.2,2,5.2,2,4,0,4,0,1.2,0],'П':[0,0,0,9,0,9,5,9,5,9,5,0],'Р':[0,0,0,9,0,9,4,9,4,9,5,7.6,5,7.6,5,5.8,5,5.8,4,4.4,4,4.4,0,4.4],'С':[5,7.4,4,9,4,9,1.2,9,1.2,9,0,7,0,7,0,2,0,2,1.2,0,1.2,0,4,0,4,0,5,1.6],'Т':[0,9,6,9,3,9,3,0],'У':[0,9,2.9,3.6,5.6,9,2.2,0,2.2,0,.6,0],'Х':[0,0,5.4,9,0,9,5.4,0],'Ц':[0,9,0,0,0,0,5,0,4.4,9,4.4,0,5,0,5,-1.6],'Ч':[0,9,0,5.4,0,5.4,1,4.2,1,4.2,5,4.2,5,9,5,0],'Щ':[0,9,0,0,3,9,3,0,6,9,6,0,0,0,6.6,0,6.6,0,6.6,-1.6],'Ъ':[0,9,1.6,9,1.6,9,1.6,0,1.6,4.8,4.8,4.8,4.8,4.8,5.6,3.4,5.6,3.4,5.6,1.4,5.6,1.4,4.8,0,4.8,0,1.6,0],'Ы':[0,9,0,0,0,4.8,3,4.8,3,4.8,3.8,3.4,3.8,3.4,3.8,1.4,3.8,1.4,3,0,3,0,0,0,5.6,9,5.6,0],'Ь':[0,9,0,0,0,4.8,3.6,4.8,3.6,4.8,4.6,3.4,4.6,3.4,4.6,1.4,4.6,1.4,3.6,0,3.6,0,0,0],'Ю':[0,0,0,9,0,4.6,2,4.6,3,0,2,2,2,2,2,7,2,7,3,9,3,9,5.6,9,5.6,9,6.6,7,6.6,7,6.6,2,6.6,2,5.6,0,5.6,0,3,0],'Я':[5,0,5,9,5,9,1,9,1,9,0,7.6,0,7.6,0,6,0,6,1,4.6,1,4.6,5,4.6,3,4.6,0,0]};
function text(m,t,y,h,z,W){const adv=c=>c===' '?4.2:(c==='М'||c==='Ю'||c==='Щ'?6.8:c==='Т'||c==='А'||c==='Д'?6:5.3)+2.1;let L=0;for(const c of t)L+=adv(c);const k=h/9,sx=W/(L-2.1)/k;m.set(M.SMOOTH,[.50,.315,.095]);let x=-W/2;for(const c of t){const g=GL[c];if(g)for(let i=0;i<g.length;i+=4){const x0=x+g[i]*k*sx,y0=y+g[i+1]*k,x1=x+g[i+2]*k*sx,y1=y+g[i+3]*k,l=hyp(x1-x0,y1-y0),w=abs(x1-x0)<.02?h*.108:h*.082,nx=-(y1-y0)/l*w,ny=(x1-x0)/l*w,s=m.n;for(const[a,b,e,f]of[[x0,y0,-1,-1],[x1,y1,1,-1],[x0,y0,-1,1],[x1,y1,1,1]])m.v(a+nx*f+(x1-x0)/l*w*.6*e,b+ny*f+(y1-y0)/l*w*.6*e,z,0,0,1,0,0);m.tri(s,s+1,s+3);m.tri(s,s+3,s+2)}x+=adv(c)*k*sx}}
// ── портик: фронтон над плоскостью фриза zf ──
const TH=Math.atan2(7.55,21.1),ct=cos(TH),st=sin(TH);
function pediment(m,R,zf,zb,k,q){// тимпан
 m.set(M.TIN,[.10,.112,.10],.15);for(let i=0;i<8;i++){const x0=lerp(-19.6,19.6,i/8),x1=lerp(-19.6,19.6,(i+1)/8),h=x=>23.35+(20.2-abs(x))*st/ct,s=m.n;for(const x of[x0,x1]){m.v(x,23.3,zf-.55,0,0,1,x,0);m.v(x,h(x),zf-.55,0,0,1,x,h(x))}m.tri(s,s+2,s+3);m.tri(s,s+3,s+1)}
 // наклонные карнизы: сечение [высота от линии ската, вынос]
 const DK=mixc(WD,BK,.55),S=[[0,-.6,0,.42,DK],[0,.42,.12,.42,LW],[.12,.42,.34,.50,mixc(WL,WD,.4)],[.34,.50,.34,1.12,DK],[.34,1.12,.78,1.12,DK],[.78,1.12,1.10,1.46,mixc(DK,WD,.4)],[1.10,1.46,1.16,1.30,CU]];
 for(const s of[-1,1]){const P=(l,h)=>[s*(21.25-l*ct+h*st),23.32+l*st+h*ct],l0=h=>h*st/ct,l1=h=>(21.25+h*st)/ct;for(const[h0,z0,h1,z1,c]of S){const pl=hyp(h1-h0,z1-z0),nz=(h1-h0)/pl,nh=-(z1-z0)/pl;m.set(c===CU?M.TIN:M.CONCRETE,c);const n=7,e=m.n;for(let i=0;i<=n;i++){const t=i/n,a=P(lerp(l0(h0),l1(h0),t),h0),b=P(lerp(l0(h1),l1(h1),t),h1);m.v(a[0],a[1],zf+z0,s*st*nh,ct*nh,nz,t*22,0);m.v(b[0],b[1],zf+z1,s*st*nh,ct*nh,nz,t*22,pl)}for(let i=0;i<n;i++){const j=e+i*2;s>0?(m.tri(j+2,j,j+1),m.tri(j+2,j+1,j+3)):(m.tri(j,j+2,j+3),m.tri(j,j+3,j+1))}}
  m.set(M.CONCRETE,LW);const n=33,L=20.6/ct;for(let i=0;i<n;i++){const l=1.3+(i+.5)*(L-1.0)/n,w=.17,a=P(l+(s>0?w:-w),.02),b=P(l-(s>0?w:-w),.02);cube(m,[a[0],a[1],zf+.50],[b[0]-a[0],b[1]-a[1],0],[s*st*.32,ct*.32,0],[0,0,.40])}
  // кровля: медные листы
  m.set(M.TIN,CU);const a=P(l0(1.16),1.16),b=P(l1(1.16),1.16),D=zf+1.3-zb;s>0?m.quad([a[0],a[1],zf+1.3],[0,0,-D],[b[0]-a[0],b[1]-a[1],0],5):m.quad([a[0],a[1],zb],[0,0,D],[b[0]-a[0],b[1]-a[1],0],5);
  // постаменты по краям и на вершине
  m.set(M.CONCRETE,mixc(WL,WD,.35));bx(m,s*18.6-1.05,s*18.6+1.05,24.2,25.5,zf-.9,zf+1.05,'xXYZz')}
 m.set(M.CONCRETE,mixc(WL,WD,.35));bx(m,-1.25,1.25,31.0,31.95,zf-1.1,zf+1.1,'xXYZz');
 // рельеф и три фигуры
 m.push().T(0,23.36,zf-.55);statue(m,['magi','valens','rise','bless'][k],TMP);m.pop();
 m.push().T(0,31.95,zf-.1);statue(m,'evan',{...GRN,mir:k&1});m.pop();for(const s of[-1,1]){m.push().T(s*18.6,25.5,zf+.1);statue(m,(s>0)===(k%2===0)?'apoB':'apoA',{...GRN,mir:s<0,s:1.02});m.pop()}}
// ── собор ──
const TXT=['ХРАМЪ МОЙ ХРАМЪ МОЛИТВЫ НАРЕЧЕТСЯ','НА ТЯ ГОСПОДИ УПОВАХОМЪ ДА НЕ ПОСТЫДИМСЯ ВО ВЕКИ','ГОСПОДИ СИЛОЮ ТВОЕЮ ВОЗВЕСЕЛИТСЯ ЦАРЬ','ЦАРЮ ЦАРСТВУЮЩИХЪ'];
// четверть плана → всё кольцо; порядок — чтобы (dz,−dx) смотрело наружу
const quad4=P=>{const Q=P.slice(),o=[];for(const p of Q.slice().reverse())o.push([p[0],p[1]]);for(const p of Q)o.push([-p[0],p[1]]);for(const p of Q.slice().reverse())o.push([-p[0],-p[1]]);for(const p of Q)o.push([p[0],-p[1]]);return o.filter((p,i)=>{const q=o[(i+1)%o.length];return hyp(p[0]-q[0],p[1]-q[1])>.05})};
const AX=27.4,AZ=32.7,WX=41.2,WZ=25.6,PX=19.95,ZF=38.2,XF=46.8;
export const RFR=quad4([[PX,ZF],[PX,AZ+.12],[AX+.12,AZ+.12],[AX+.12,WZ+.12],[WX+.12,WZ+.12],[WX+.12,PX],[XF,PX]]);
export const RPL=quad4([[21.7,39.5],[21.7,34.4],[29.1,34.4],[29.1,27.3],[42.9,27.3],[42.9,21.7],[48.2,21.7]]);
const RAT=quad4([[AX-.3,AZ-.6],[AX-.3,WZ-.25],[WX-.2,WZ-.25]]);
export function cathedral(m){const R=rng(1858);m.push().T(CX+ISA.c[0],0,ISA.c[1]).RY(ISA.a);const DK=mixc(WD,BK,.55),MG=mixc(WL,WD,.35);
 // цоколь из красного гранита, четыре уступа
 m.begin('Исаакий цоколь','cen');for(const p of split())ring(m,p,[[.62,-.12,.62,.62,M.STONE,RP],[.62,.62,.40,.62,M.STONE,RP],[.40,.62,.40,1.22,M.STONE,mixc(RP,WD,.12)],[.40,1.22,.18,1.22,M.STONE,RP],[.18,1.22,.18,1.84,M.STONE,RP],[.18,1.84,0,1.84,M.STONE,RP],[0,1.84,0,Y,M.STONE,mixc(RP,WD,.1)],[0,Y,-1.75,Y,M.STONE,RP]],4.4,1);for(const k of[0,1,2])steps(m,k);
 // карниз по всему периметру: архитрав, гранитный фриз, сухарики, вынос и медный слив
 const FR=FRC;ring(m,RFR,[[0,YA,0,19.78,M.CONCRETE,WL],[.07,19.78,.07,20.12,M.CONCRETE,WL],[0,19.78,.07,19.78,M.CONCRETE,DK],[.14,20.12,.14,20.48,M.CONCRETE,WL],[.07,20.12,.14,20.12,M.CONCRETE,DK],[.14,20.48,.34,20.60,M.CONCRETE,MG],[.34,20.60,.03,20.66,M.CONCRETE,MG],[.03,20.66,.03,21.66,M.STONE,FR],[.03,21.66,.42,21.84,M.CONCRETE,DK],[.42,21.84,.42,22.30,M.CONCRETE,DK],[.42,22.30,1.06,22.30,M.CONCRETE,DK],[1.06,22.30,1.06,22.74,M.CONCRETE,DK],[1.06,22.74,1.42,23.26,M.CONCRETE,mixc(DK,WD,.45)],[1.42,23.26,1.05,23.30,M.TIN,CU],[1.05,23.30,1.0,23.82,M.TIN,CU],[1.0,23.82,-.9,23.9,M.TIN,CU]]);
 dent(m,RFR,.42,.82,21.88,22.27,.34,.64);
 // второй карниз аттика и парапет
 ring(m,RAT,[[0,28.95,.25,29.1,M.CONCRETE,DK],[.25,29.1,.25,29.52,M.CONCRETE,DK],[.25,29.52,.85,29.52,M.CONCRETE,DK],[.85,29.52,.85,29.92,M.CONCRETE,DK],[.85,29.92,1.12,30.32,M.CONCRETE,mixc(DK,WD,.45)],[1.12,30.32,-.5,30.5,M.TIN,CU]]);dent(m,RAT,.25,.62,29.13,29.49,.32,.60);m.end();
 for(let k=0;k<4;k++){const q=k<2?1:0;m.begin('Исаакий '+['юг','восток','север','запад'][k],'cen');m.push().RY(k*PI/2);BL=q?2.05:3.4;BH=q?.92:1.38;k%2?flank(m,R,k,q):front(m,R,k,q);m.pop();m.end()}
 BL=3.4;BH=1.38;m.begin('Исаакий верх','cen');upper(m,R);m.end();m.pop();
}
// лестницы врезаны в цоколь между базами колонн: южная — у третьей и четвёртой, северная и восточная — посередине
const NT=[[ST.x,39.5],[0,48.2],[0,39.5]],SW=ST.w,SD=ST.z1-ST.z0,rot=(k,x,z)=>k===0?[x,z]:k===1?[z,-x]:k===2?[-x,-z]:[-z,x];
function split(){const o=[],n=RPL.length,at=NT.map(([x,z],k)=>{const a=rot(k,x+SW,z),b=rot(k,x-SW,z);let i=0;for(;i<n;i++){const p=RPL[i],q=RPL[(i+1)%n],L=hyp(q[0]-p[0],q[1]-p[1]),t=((a[0]-p[0])*(q[0]-p[0])+(a[1]-p[1])*(q[1]-p[1]))/L/L;if(t>0&&t<1&&hyp(lerp(p[0],q[0],t)-a[0],lerp(p[1],q[1],t)-a[1])<.05)break}return{i,a,b}}).sort((p,q)=>p.i-q.i);at.forEach((c,j)=>{const d=at[(j+1)%at.length],r=[c.b];let i=c.i;do{i=(i+1)%n;r.push(RPL[i])}while(i!==d.i);r.push(d.a);o.push(r)});return o}
function steps(m,k){const[x,zf]=NT[k],z1=zf+.62,z0=z1-SD;m.push().RY(k*PI/2);m.set(M.STONE,RP);const t=SD/8;for(let i=0;i<8;i++){const a=z1-t*i;m.quad([x-SW,i?.3*i:-.12,a],[2*SW,0,0],[0,i?.3:.42,0],3);m.quad([x-SW,.3*(i+1),a],[2*SW,0,0],[0,0,-t],3)}
 for(const s of[-1,1])wx(m,x+s*SW,-s,c=>{for(const[a,b,h]of[[z0,zf,Y],[zf,zf+.18,1.84],[zf+.18,zf+.40,1.22],[zf+.40,zf+.62,.62]]){const[p,q]=c(a,b);m.quad([p,-.12,0],[q-p,0,0],[0,h+.12,0],3)}});m.pop()}
// пол портика: серые плиты и розовый гранит, над лестницей вырез
function tiles(m,k,z,n,d){const c=NT[k]&&[NT[k][0]-SW,NT[k][0]+SW,NT[k][1]+.62-SD,99],e=.003;for(let i=0;i<16;i++)for(let j=0;j<n;j++){const x=-21.6+i*2.7,b=z-j*d;m.set(M.STONE,(i+j)&1?[.93,.77,.70]:[.86,.86,.84]);for(const[p,q,u,v]of sub([x,x+2.7,b-d,b],c?[c]:[])){const s=m.n;for(const[f,g]of[[p-e,v+e],[q+e,v+e],[p-e,u-e],[q+e,u-e]])m.v(f,Y+.004,g,0,1,0,f,g);m.tri(s,s+1,s+3);m.tri(s,s+3,s+2)}}}
const X8=[-18.9,-13.5,-8.1,-2.7,2.7,8.1,13.5,18.9];
// плоскость антаблемента портика изнутри, потолок с кессонами, надпись
function porch(m,R,k,q,zc,zw){const zf=zc+.9,W=19.95;m.set(M.CONCRETE,mixc(WL,WD,.4));m.quad([-W,YA,zc-.9],[2*W,0,0],[0,0,1.8],3.8);m.quad([W-1.8,YA,zc-.9],[-2*W+3.6,0,0],[0,1.5,0],3.8);
 for(const s of[-1,1]){const a=s>0?W-1.8:-W;m.quad([a,YA,zw],[1.8,0,0],[0,0,zc-.9-zw],3.8);wx(m,s*(W-1.8),-s,c=>{const[a,b]=c(zw,zc-.9);m.quad([a,YA,0],[b-a,0,0],[0,1.5,0],3.8)})}
 // потолок: тёмные кессоны
 m.set(M.CONCRETE,[.36,.345,.32]);m.quad([-W,20.95,zw],[2*W,0,0],[0,0,zc-zw],3.2);m.set(M.CONCRETE,[.50,.48,.44]);const nx=k%2?14:14,nz=max(1,round((zc-zw)/2.8));for(let i=0;i<=nx;i++){const x=lerp(-18.1,18.1,i/nx);m.box(x-.22,20.5,zw,x+.22,20.96,zc-.9,'xXy',6)}for(let j=1;j<nz;j++){const z=lerp(zw,zc-.9,j/nz);m.box(-18.1,20.52,z-.22,18.1,20.96,z+.22,'zZy',6)}
 // светлая доска с надписью
 m.set(M.CONCRETE,LW);bx(m,-9.3,9.3,20.68,21.66,zf,zf+.10,'xXyYZ',4.7);text(m,TXT[k],20.80,.76,zf+.22,k===3?9:17.0);
 pediment(m,R,zf,k%2?WX-.5:29,k,q)}
// южная и северная стороны: портик в три ряда, двери, ниши, стены ризалита и крыла с окном
function front(m,R,k,q){for(const x of X8)column(m,x,37.3,q);for(const z of[31.9,26.5])for(const x of[-18.9,-8.1,8.1,18.9])column(m,x,z,q&&z>30?1:0);porch(m,R,k,q,37.3,21.8);
 tiles(m,k,39.45,7,2.53);
 const H=[],zd=21.8;// ниши по бокам от дверей
 for(const s of[-1,1])H.push([s*13.5-2.35,s*13.5+2.35,Y,17.05]);blk(m,R,-20.4,-7.4,Y,YA+1.5,zd,H,{so:.12,top:.4});blk(m,R,7.4,20.4,Y,YA+1.5,zd,H,{so:.12,top:.4});for(const s of[-1,1])niche(m,R,s,zd,q,k);
 for(const s of[-1,1]){pil(m,s*18.9,.8,zd,0);pil(m,s*8.4,.8,zd,0);wx(m,s*20.4,-s,c=>{const[a,b]=c(zd,AZ);blk(m,R,a,b,Y,YA+1.5,0,[],{so:.1,top:.4});for(const z of[26.5,31.6])pil(m,s>0?z:-z,.75,0,0)})}
 portal(m,R,k,q);
 // ризалит и крыло
 for(const s of[-1,1]){const a=s>0?20.4:-AX,b=s>0?AX:-20.4;blk(m,R,a,b,Y,YA,AZ);m.set(M.CONCRETE,MGC);bx(m,min(s*20.4,s*(AX+.18)),max(s*20.4,s*(AX+.18)),5.18,5.52,AZ,AZ+.2,'xXyYZ');wx(m,s*AX,s,c=>{const[a,b]=c(WZ,AZ);blk(m,R,a,b,Y,YA,0);m.set(M.CONCRETE,MGC);bx(m,a,b,5.18,5.52,0,.2,'yYZ')});wing(m,R,s,k,q);
  // аттик: стена над карнизом, парапет, углы крыла
  blk(m,R,min(s*17,s*(AX-.3)),max(s*17,s*(AX-.3)),23.7,29.0,AZ-.6);wx(m,s*(AX-.3),s,c=>{const[a,b]=c(WZ-.25,AZ-.6);blk(m,R,a,b,23.7,29,0)});const x0=min(s*(AX-.3),s*(WX-.2)),x1=max(s*(AX-.3),s*(WX-.2));blk(m,R,x0,x1,23.7,29.0,WZ-.25);blk(m,R,x0,x1,30.4,32.9,WZ-.55,[],{top:.3});
  m.set(M.CONCRETE,DKC);bx(m,x0-(s<0?.4:0),x1+(s>0?.4:0),32.9,33.35,WZ-1.3,WZ-.2,'xXyYzZ')}
 blk(m,R,-19.3,19.3,28,32.9,28.9,[],{top:.3});m.set(M.CONCRETE,DKC);bx(m,-19.3,19.3,32.9,33.35,28,29.25,'yYzZ')}
// полукруглая ниша: конха, рельеф, малая бронзовая дверь
function niche(m,R,s,z,q,k){const cx=s*13.5,w=2.35,ys=14.7,n=12;arch(m,cx,w,Y,ys,z,.02,{g:0,n:12,f:.34,fh:.1});m.set(M.CONCRETE,mixc(WL,WD,.38));const P=(a,y)=>[cx+cos(a)*w,y,z-sin(a)*w];
 const cyl=(y0,y1,c,mat)=>{m.set(mat??M.CONCRETE,c,mat?.15:1);const k=max(1,round((y1-y0)/3)),e=m.n;for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){const a=PI*i/n,p=P(a,lerp(y0,y1,j/k));m.v(...p,-cos(a),0,sin(a),a*w,p[1])}for(let j=0;j<k;j++)for(let i=0;i<n;i++){const o=e+j*(n+1)+i;m.tri(o+1,o,o+n+1);m.tri(o+1,o+n+1,o+n+2)}};cyl(Y,8.6,mixc(WL,WD,.32));cyl(8.6,8.9,mixc(WL,WD,.5));cyl(11.7,ys-1.3,mixc(WL,WD,.30));cyl(ys-1.3,ys,mixc(WL,WD,.75));cyl(8.9,11.7,[.17,.175,.15],M.TIN);
 {// конха, тёмная
  m.set(M.CONCRETE,mixc(WD,BK,.62));const e=m.n,r=5;for(let j=0;j<=r;j++)for(let i=0;i<=n;i++){const b=PI/2*j/r,a=PI*i/n,x=cos(a)*cos(b),zz=sin(a)*cos(b),y=sin(b);m.v(cx+x*w,ys+y*w,z-zz*w,-x,-y,zz,a*w,b*w)}for(let j=0;j<r;j++)for(let i=0;i<n;i++){const o=e+j*(n+1)+i;m.tri(o+1,o,o+n+1);m.tri(o+1,o+n+1,o+n+2)}}
 m.push().T(cx,8.95,z-w+.05);statue(m,(s>0)===(k===0)?'nisA':'nisB',BRZ);m.pop();
 m.set(M.TIN,[.21,.225,.185],.15);bx(m,cx-1.18,cx+1.18,Y,7.9,z-w,z-w+.22,'xXYZ');m.set(M.CONCRETE,MGC);for(const e of[-1,1])bx(m,min(cx+e*1.18,cx+e*1.5),max(cx+e*1.18,cx+e*1.5),Y,8.2,z-w,z-w+.42,'xXYZ');bx(m,cx-1.5,cx+1.5,7.9,8.4,z-w,z-w+.5,'xXyYZ');for(const e of[-1,1])for(let j=0;j<3;j++){m.set(M.TIN,[.30,.32,.27],.15);const x=cx+e*.56,y=Y+.35+j*1.8;bx(m,x-.42,x+.42,y,y+1.55,z-w+.22,z-w+.27,'xXyYZ');m.set(M.TIN,[.17,.18,.15],.15);bx(m,x-.3,x+.3,y+.12,y+1.43,z-w+.27,z-w+.29,'Z')}}
// главный портал — по снимкам створок в упор: мраморный наличник с акантом, золочёные сухарики, чёрная бронза
const fq=(m,a,b,c,d)=>{const u=b.map((v,i)=>v-a[i]),w=d.map((v,i)=>v-a[i]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],s=m.n;for(const p of[a,b,c,d])m.v(...p,...n,p[0],p[1]);m.tri(s,s+1,s+2);m.tri(s,s+2,s+3)};
// скошенная рамка вокруг выреза: край на плите, гребень, дно
const bevel=(m,a,b,c,d,z0,z1,z2,e,g)=>{const K=t=>[[a-t,c-t],[b+t,c-t],[b+t,d+t],[a-t,d+t]],O=K(e),P=K(e*.35),Q=K(-g);for(let i=0;i<4;i++){const j=(i+1)%4;fq(m,[...O[i],z0],[...O[j],z0],[...P[j],z1],[...P[i],z1]);fq(m,[...P[i],z1],[...P[j],z1],[...Q[j],z2],[...Q[i],z2])}};
function portal(m,R,k,q){const z=22.75,W=2.95,T=13.76,D=.72;blk(m,R,-7.4,7.4,Y,YA+1.5,z,[[-W,W,Y,T]],{top:.4});for(const s of[-1,1])wx(m,s*7.4,s,c=>{const[a,b]=c(21.8,z);blk(m,R,a,b,Y,YA+1.5,0,[],{top:.4})});
 for(const s of[-1,1])wx(m,s*W,-s,c=>{const[a,b]=c(z-D,z);m.set(M.CONCRETE,WL);m.quad([a,Y,0],[b-a,0,0],[0,T-Y,0],4)});m.set(M.CONCRETE,MGC);m.quad([-W,T,z-D],[2*W,0,0],[0,0,D],4);
 // наличник ступенями, по широкой полосе — листья
 const LF=mixc(LW,WD,.62);for(const[o,w,d,c]of[[W,3.3,.10,LW],[3.3,3.6,.18,WL],[3.6,4.05,.25,LF]]){m.set(M.CONCRETE,c);for(const s of[-1,1])bx(m,min(s*w,s*o),max(s*w,s*o),Y,T+w-W,z,z+d,'xXZ');bx(m,-o,o,T+o-W,T+w-W,z,z+d,'yYZ')}
 if(q){m.set(M.CONCRETE,LW);const kt=(x,y,u,v)=>{const s=m.n,g=z+.258;m.v(x-u*.2,y-v*.2,g,-.3,-.3,1,x-u*.2,y-v*.2);m.v(x+v*.16,y-u*.16,g+.03,.3,0,1,x+v*.16,y-u*.16);m.v(x+u*.22,y+v*.22,g,.2,.5,1,x+u*.22,y+v*.22);m.v(x-v*.16,y+u*.16,g+.03,-.3,0,1,x-v*.16,y+u*.16);m.tri(s,s+1,s+2);m.tri(s,s+2,s+3)};for(let y=Y+.3;y<T+.7;y+=.44)for(const s of[-1,1])kt(s*3.825,y,0,1);for(let x=-3.36;x<3.4;x+=.42)kt(x,T+.875,x<0?-1:1,0)}
 m.set(M.CONCRETE,WL);bx(m,-4.05,4.05,14.86,15.28,z,z+.16,'xXZ');m.set(M.CONCRETE,LW);bx(m,-4.35,4.35,15.28,15.6,z,z+.2,'xXyZ');bx(m,-4.6,4.6,15.6,15.86,z,z+.62,'xXyZ');bx(m,-4.85,4.85,15.86,16.28,z,z+.9,'xXyYZ');dent(m,[[4.3,z+.2],[-4.3,z+.2]],0,.26,15.31,15.56,.16,.33,[.74,.56,.27],1);
 for(const s of[-1,1]){m.set(M.CONCRETE,LW);bx(m,s*4.32-.2,s*4.32+.2,14.3,15.28,z,z+.48,'xXyZ');m.set(M.CONCRETE,LF);bx(m,s*4.32-.14,s*4.32+.14,13.55,14.3,z,z+.2,'xXyZ')}
 // бронза: плоскость створок утоплена, на ней плита с вырезами, рамки, заклёпки, пилястры и карниз
 m.push().T(0,Y,z-D);const B0=[.085,.094,.08],B1=[.17,.187,.158],B2=[.235,.26,.22];m.set(M.TIN,B0,.15);m.quad([-W,0,0],[2*W,0,0],[0,T-Y,0],4);
 for(const s of[-1,1]){const S=([a,b,c,d])=>s>0?[a,b,c,d]:[-b,-a,c,d],H=[[.42,1.92,.90,2.05],[.42,1.92,2.29,5.0],[.42,1.92,5.30,6.50]].map(S);m.set(M.TIN,B1,.15);for(const[a,b,c,d]of sub(S([.15,2.14,0,6.62]),H))pc(m,a,b,c,d,.10);m.c=B2;for(const h of H)bevel(m,...h,.10,.17,.0,.07,.05);
  // раковина ниши сидит в арке: пазухи над ней
  {const cx=s*1.17,e=m.n;m.c=B1;for(let i=0;i<=8;i++){const a=PI*i/8,x=cx+cos(a)*.69;m.v(x,4.26+sin(a)*.69,.085,0,0,1,x,0);m.v(x,5.0,.085,0,0,1,x,1)}for(let i=0;i<8;i++){const o=e+i*2;m.tri(o,o+1,o+3);m.tri(o,o+3,o+2)}}
  if(q){m.c=B2;for(const x of[.285,2.03])for(let j=0;j<13;j++){const y=.28+j*.515,e=m.n,g=.035;for(const[a,b]of[[-g,-g],[g,-g],[g,g],[-g,g]])m.v(s*x+a,y+b,.10,a*20,b*20,.5,s*x+a,y+b);m.v(s*x,y,.135,0,0,1,s*x,y);for(let i=0;i<4;i++)m.tri(e+i,e+(i+1)%4,e+4)}}
  const x=s*2.54,w=.36;m.c=B1;bx(m,x-w-.05,x+w+.05,0,.42,0,.36,'xXYZ');bx(m,x-w,x+w,.42,.72,0,.31,'xXYZ');bx(m,x-w+.03,x+w-.03,.72,6.92,0,.24,'xXZ');m.c=B0;for(const e of[-.21,-.07,.07,.21])m.quad([x+e-.035,.95,.245],[.07,0,0],[0,5.75,0],6);m.c=BC;m.push().T(x,6.92,.12);m.mul([.42,0,0,0,1,0,0,0,.30]);capit(m,.82,1.13,0,1);m.pop();m.c=B1;bx(m,x-w,x+w,9.2,10.72,0,.22,'xXZ')}
 m.c=B1;bx(m,-.15,.15,0,6.62,0,.16,'xXZ');m.c=B2;for(let j=0;j<11;j++)m.quad([-.075,.35+j*.57,.165],[.15,0,0],[0,.30,0],4);bx(m,-2.2,2.2,6.62,6.72,0,.17,'yYZ');bx(m,-2.2,2.2,7.60,7.68,0,.17,'yYZ');m.c=B1;m.quad([-2.2,6.72,.03],[4.4,0,0],[0,.88,0],5);bx(m,-2.2,2.2,7.68,8.05,0,.12,'Z');
 bx(m,-W,W,8.05,8.32,0,.30,'yZ');m.c=B0;bx(m,-W,W,8.32,8.54,0,.32,'Z');m.c=B1;bx(m,-W,W,8.54,8.74,0,.54,'yZ');m.c=B2;bx(m,-W,W,8.74,8.92,0,.60,'yYZ');for(let i=0;i<22;i++)cube(m,[-2.86+i*.2655,8.34,.32],[.145,0,0],[0,.19,0],[0,0,.18]);m.set(M.TIN,B1,.15);bx(m,-W,W,8.92,9.2,0,.22,'YZ');bx(m,-W,W,10.72,11.36,0,.26,'yZ');
 statue(m,q?'door':'doorL',BRZ);m.pop();
 // чёрный барьер перед створками
 m.set(M.METAL,0x15181a);const g=z+.95;for(const y of[.12,1.0])bx(m,-3.9,3.9,Y+y,Y+y+.035,g-.015,g+.015,'yYzZ',9);for(let i=0;i<=30;i++){const x=-3.9+i*.26,w=i%6?.008:.02,e=m.n;for(const[a,b]of[[-w,0],[w,0],[w,1.02],[-w,1.02]])m.v(x+a,Y+b,g,a*40,0,1,a,b);m.tri(e,e+1,e+2);m.tri(e,e+2,e+3);m.tri(e,e+2,e+1);m.tri(e,e+3,e+2)}}
// крыло: стена с окном-эдикулой, угловая пилястра, статуя на карнизе, ангелы со светильником
function wing(m,R,s,k,q){const cx=s*33.6,w=1.35,y0=5.6,ys=12.15,z=WZ,x0=min(s*AX,s*(WX+.1)),x1=max(s*AX,s*(WX+.1));blk(m,R,x0,x1,Y,YA,z,[[cx-w,cx+w,y0,ys+w]]);arch(m,cx,w,y0,ys,z,.55,{f:.34,fh:.16,nv:4,nh:7,g:M.EMIT,gc:0xd8b070,ga:.08});
 m.set(M.CONCRETE,MGC);bx(m,x0,x1,5.12,5.52,z,z+.28,'yYZ');bx(m,x0,x1,Y,2.95,z,z+.22,'YZ');m.set(M.STONE,FRC);bx(m,cx-1.9,cx+1.9,3.75,5.12,z,z+.12,'xXyZ');
 for(const e of[-1,1]){const x=cx+e*2.6;m.set(M.CONCRETE,WL);bx(m,x-.36,x+.36,3.9,5.1,z,z+.62,'xXyZ');bx(m,x-.5,x+.5,5.1,5.6,z,z+1.12,'xXyYZ');bx(m,x-.44,x+.44,5.6,6.95,z,z+1.02,'xXZ');bx(m,x-.52,x+.52,6.95,7.2,z,z+1.12,'xXyYZ');colon(m,x,7.2,z+.6,.35,7.0,2);m.set(M.CONCRETE,mixc(WL,WD,.2));bx(m,x-.36,x+.36,7.2,14.2,z,z+.16,'xXZ')}
 m.set(M.CONCRETE,WL);bx(m,cx-3.15,cx+3.15,14.2,14.75,z,z+1.05,'xXyZ');m.set(M.STONE,FRC);bx(m,cx-3.1,cx+3.1,14.75,15.35,z,z+1.0,'xXZ');m.set(M.CONCRETE,DKC);bx(m,cx-3.45,cx+3.45,15.35,15.6,z,z+1.3,'xXyZ');bx(m,cx-3.75,cx+3.75,15.6,15.95,z,z+1.55,'xXyYZ');
 {// лучковый фронтон с резьбой
  const rr=5.1,cy=17.65-rr,a0=Math.asin(3.45/rr),n=10,A=(t,r)=>{const a=lerp(-a0,a0,t);return[cx+sin(a)*r,cy+cos(a)*r,sin(a),cos(a)]};m.set(M.CONCRETE,mixc(DKC,BK,.4));let e=m.n;for(let i=0;i<=n;i++){const p=A(i/n,rr);m.v(p[0],15.95,z+.8,0,0,1,p[0],0);m.v(p[0],p[1],z+.8,0,0,1,p[0],p[1])}for(let i=0;i<n;i++){const o=e+i*2;m.tri(o,o+2,o+3);m.tri(o,o+3,o+1)}
  m.set(M.CONCRETE,DKC);for(const[r0,z0,r1,z1]of[[rr-.32,.8,rr-.32,1.35],[rr-.32,1.35,rr+.02,1.5],[rr+.02,1.5,rr+.06,0]]){e=m.n;const pl=hyp(r1-r0,z1-z0),nz=(r1-r0)/pl,nr=-(z1-z0)/pl;for(let i=0;i<=n;i++){const a=A(i/n,r0),b=A(i/n,r1);m.v(a[0],a[1],z+z0,a[2]*nr,a[3]*nr,nz,i,0);m.v(b[0],b[1],z+z1,a[2]*nr,a[3]*nr,nz,i,pl)}for(let i=0;i<n;i++){const o=e+i*2;m.tri(o,o+2,o+3);m.tri(o,o+3,o+1)}}
  m.push().T(cx,16.0,z+.8);statue(m,'shell',{c0:[.16,.155,.145],c1:[.40,.39,.37]});m.pop()}
 // решётка подвала, угловая пилястра
 m.set(M.GLOSS,0x15181a);m.quad([cx-1.1,1.25,z+1.92],[2.2,0,0],[0,.55,0],3);m.set(M.METAL,0x2a2c2c);for(let i=0;i<=8;i++)m.quad([cx-1.1+i*.275-.02,1.25,z+1.94],[.04,0,0],[0,.55,0],3);pil(m,s*40.4,.82,z,q);
 // две бронзовые фигуры на углу аттика — эта на южной (северной) грани
 m.set(M.CONCRETE,MGC);bx(m,s*39.5-1.0,s*39.5+1.0,23.7,24.35,WZ-.3,WZ+1.15,'xXYZ');m.push().T(s*39.5,24.35,WZ+.35);statue(m,k%2===0&&s>0?'apoB':'apoA',{...GRL,mir:s<0,s:.95});m.pop();
 m.push().T(s*38.0,33.35,WZ-2.75);statue(m,'torch',{...GRN,mir:s<0});m.pop()}
// восточная и западная стороны: один ряд колонн, три высоких окна, фонари
function flank(m,R,k,q){for(const x of X8)column(m,x,45.9,q);porch(m,R,k,q,45.9,WX);tiles(m,k,48.15,3,2.32);
 const H=[[-1.8,1.8,5.7,13.75]],z=WX;for(const s of[-1,1])H.push([s*16.2-1.28,s*16.2+1.28,5.55,13.9]);blk(m,R,-WZ-.1,WZ+.1,Y,YA+1.5,z,H,{top:.5});
 arch(m,0,1.8,5.7,11.95,z,.7,{f:.5,fh:.16,nv:4,nh:5,g:M.EMIT,gc:0xe0b050,ga:.16,n:12});for(const s of[-1,1])arch(m,s*16.2,1.28,5.55,12.62,z,.7,{f:.32,fh:.14,nv:4,nh:7,g:M.EMIT,gc:0xe0b050,ga:.10});
 m.set(M.CONCRETE,MGC);for(const[a,b]of[[-WZ,-2.3],[2.3,WZ]])bx(m,a,b,5.12,5.5,z,z+.24,'yYZxX');bx(m,-WZ,WZ,Y,3.0,z,z+.2,'YZ');for(const s of[-1,1])for(const x of[13.4,19.0,24.7])pil(m,s*x,.82,z,q);
 for(const s of[-1,1]){m.set(M.WOOD,[.40,.27,.19]);bx(m,s*5.4-.62,s*5.4+.62,Y,4.75,z,z+.06,'xXYZ');m.set(M.GLOSS,0x15181a);m.quad([s*16.2-.75,3.35,z+.03],[1.5,0,0],[0,1.1,0],3);m.set(M.METAL,0x2a2c2c);for(let i=0;i<=6;i++)m.quad([s*16.2-.75+i*.25-.02,3.35,z+.05],[.04,0,0],[0,1.1,0],3)}
 // чёрные фонари между колоннами
 for(const x of[-16.2,-10.8,-5.4,0,5.4,10.8,16.2]){m.push().T(x,0,44.4);m.set(M.METAL,0x14171a);m.tube([[0,20.5,0],[0,16.9,0]],.025,4);m.lathe([[.05,16.9],[.30,16.72],[.34,16.62]],6);m.lathe([[.17,15.78],[.05,15.62],[0,15.55]],6);for(let i=0;i<6;i++){const a=i*PI/3;m.tube([[cos(a)*.33,16.64,sin(a)*.33],[cos(a)*.18,15.78,sin(a)*.18]],.018,3)}m.set(M.EMIT,0xffdca0,.34);m.lathe([[.15,15.8],[.30,16.62]],6);m.pop();if(x%10.8===0)m.light(x,15.6,44.4,0xffb870,16,.2)}
 for(const s of[-1,1]){// аттик, парапет и вторая фигура угла
  blk(m,R,min(s*1,s*(WZ-.25)),max(s*1,s*(WZ-.25)),23.7,29.0,WX-.2);blk(m,R,min(0,s*(WZ-.55)),max(0,s*(WZ-.55)),30.4,32.9,WX-.5,[],{top:.3});m.set(M.CONCRETE,DKC);bx(m,min(0,s*(WZ-.2)),max(0,s*(WZ-.2)),32.9,33.35,WX-1.3,WX-.1,'xXyYzZ');m.set(M.CONCRETE,MGC);bx(m,s*23.7-1.0,s*23.7+1.0,23.7,24.35,WX-.3,WX+1.15,'xXYZ');m.push().T(s*23.7,24.35,WX+.35);statue(m,s>0?'apoA':'apoB',{...GRL,mir:s>0,s:.95});m.pop()}}
// ── верх: кровля, колокольни, барабан, купол, фонарик ──
function upper(m,R){const DK=DKC;m.set(M.TIN,[.30,.34,.33]);m.quad([-WX+.6,33.0,WZ-.9],[2*WX-1.2,0,0],[0,0,-2*WZ+1.8],9);for(const s of[-1,1])m.quad([-AX+.4,33.0,s>0?28.6:-WZ],[2*AX-.8,0,0],[0,0,s>0?-3.4:-3.2],9);for(const s of[-1,1])m.quad([-AX+.3,30.45,s>0?AZ-.7:-28.0],[2*AX-.6,0,0],[0,0,-4.2],9);
 for(const a of[-1,1])for(const b of[-1,1])tower(m,R,a*23.6,b*24.6);
 // стилобат барабана
 const N=60;m.set(M.CONCRETE,mixc(WL,WD,.12));for(let j=0;j<9;j++)for(let i=0;i<N;i++){const a0=(i+(j&1)*.5)/N*2*PI,a1=a0+2*PI/N,y0=33+j,y1=y0+1,r=17.4;const t=R();m.c=(t<.16?mixc(WL,WB,.7):t<.22?mixc(WL,WD,.4):WL).map(v=>v*(.9+R()*.1));const s=m.n;for(const[a,y]of[[a1,y0],[a0,y0],[a0,y1],[a1,y1]])m.v(cos(a)*r,y,sin(a)*r,cos(a),0,sin(a),a*r,y);m.tri(s,s+1,s+2);m.tri(s,s+2,s+3)}
 m.set(M.CONCRETE,DK);lat(m,[[17.4,42],[17.85,42.2],[17.85,42.62],[17.5,42.86]],N);m.set(M.STONE,[.70,.68,.65]);lat(m,[[17.5,42.86],[11.6,42.9]],N);
 // 24 колонны
 for(let i=0;i<24;i++){const a=(i+.5)*PI/12;colon(m,sin(a)*15.8,42.9,cos(a)*15.8,.56,14.0,1,.072,.125)}
 // стена барабана, пилястры и окна
 m.set(M.CONCRETE,WL);lat(m,[[11.6,42.9],[11.6,47.5],[11.6,52.2],[11.6,57]],48);for(let i=0;i<24;i++){const a=(i+.5)*PI/12;m.push().RY(a);m.set(M.CONCRETE,LW);bx(m,-.5,.5,42.9,56.8,11.3,11.98,'xXZ',5);m.set(M.CONCRETE,MGC);bx(m,-.58,.58,51.6,52.0,11.3,12.1,'xXyYZ');m.pop()}
 for(let i=0;i<12;i++){m.push().RY(i*PI/6);const w=1.5,z=11.72;arch(m,0,w,45.1,53.1,z,.03,{n:8,f:.24,fh:.12,g:M.EMIT,gc:0xd8b070,ga:.08,nv:4,nh:7,fan:0});m.pop()}
 // антаблемент галереи
 m.set(M.CONCRETE,WL);lat(m,[[14.7,56.9],[16.45,56.9]],N);m.set(M.CONCRETE,WL);lat(m,[[16.45,56.9],[16.45,57.9]],N);m.set(M.CONCRETE,DK);lat(m,[[14.7,57.9],[14.7,56.9]],N);lat(m,[[16.45,57.9],[16.8,58.1],[16.8,58.6]],N);lat(m,[[16.8,58.6],[17.7,58.65],[17.7,59.2],[18.05,59.8],[17.6,59.95]],N);m.set(M.CONCRETE,[.5,.48,.45]);lat(m,[[11.6,57.4],[14.7,57.4]].reverse(),N);m.set(M.TIN,CU);lat(m,[[17.6,59.95],[11.6,60.4]],N);
 const rc=[];for(let i=0;i<72;i++){const a=-i/72*2*PI;rc.push([cos(a)*16.8,sin(a)*16.8])}m.set(M.CONCRETE,LW);for(let i=0;i<150;i++){const a=i/150*2*PI,c=cos(a),s=sin(a),w=.32;cube(m,[c*16.8-s*w/-2,58.18,s*16.8+c*w/-2].map((v,j)=>j===1?v:v),[-s*w,0,c*w].map(v=>-v),[0,.38,0],[c*.5,0,s*.5])}
 // балюстрада и 24 ангела
 m.set(M.TIN,[.30,.40,.34],.15);lat(m,[[15.7,60.2],[16.1,60.2],[16.1,60.6],[15.7,60.6]],48);lat(m,[[15.7,62.0],[16.15,62.0],[16.15,62.4],[15.7,62.4],[15.7,62.0]],48);for(let i=0;i<24;i++){const a=(i+.5)*PI/12;m.push().RY(a);m.set(M.TIN,[.30,.40,.34],.15);bx(m,-.55,.55,60.2,62.5,15.45,16.35,'xXzZY');for(let j=1;j<7;j++){const b=j/7*PI/12;m.push().RY(b);m.lathe([[.09,60.6],[.17,61.1],[.09,62.0]],3);m.pop()}m.pop()}
 for(let i=0;i<24;i++){const a=(i+.5)*PI/12;m.push().RY(a).T(0,62.5,15.9);statue(m,i&1?'galA':'galB',{...GRN,mir:i%4>1});m.pop()}
 // верхний аттик с малыми окнами
 m.set(M.CONCRETE,WL);lat(m,[[11.6,60.3],[11.6,64.4],[11.6,68.2]],48);for(let i=0;i<24;i++){m.push().RY(i*PI/12);m.set(M.EMIT,0xd8b070,.08);bx(m,-.88,.88,64.9,67.3,11.4,11.68,'Z');m.set(M.CONCRETE,MGC);for(const s of[-1,1])bx(m,s*1.02-.14,s*1.02+.14,64.7,67.5,11.4,11.8,'xXZ');bx(m,-1.16,1.16,67.3,67.6,11.4,11.85,'yYxXZ');bx(m,-1.16,1.16,64.6,64.9,11.4,11.85,'YZxX');m.set(M.METAL,0x23272a);m.quad([-.03,64.9,11.72],[.06,0,0],[0,2.4,0],5);m.quad([-.88,66.1,11.72],[1.76,0,0],[0,.06,0],5);m.pop();m.push().RY((i+.5)*PI/12);m.set(M.STONE,FRC);bx(m,-.34,.34,60.6,68.2,11.4,11.86,'xXZ',4);m.pop()}
 m.set(M.CONCRETE,LW);lat(m,[[11.6,68.2],[11.95,68.3],[11.95,70.3]],48);m.set(M.CONCRETE,DK);lat(m,[[11.95,70.3],[12.75,70.5],[12.85,71.4],[12.4,71.7]],48);
 // золотой купол: ребристый, у основания слуховые окошки
 m.set(M.GOLD,GO);const D=[];for(let i=0;i<=13;i++){const a=i/13*1.215;D.push([12.4*Math.pow(cos(a),.93),71.7+14.45*sin(a)])}m.lathe(D,72);
 for(let i=0;i<24;i++){m.push().RY((i+.5)*PI/12);m.set(M.GOLD,0xffc65a);const s=m.n;D.forEach(([r,y],j)=>{const a=D[max(0,j-1)],b=D[min(13,j+1)],nz=b[1]-a[1],ny=a[0]-b[0],l=hyp(nz,ny),w=.05+.14*r/12.4;for(const[e,h,n]of[[-1,0,-1],[-.8,.16,-.4],[.8,.16,.4],[1,0,1]])m.v(e*w,y+ny/l*h,r+nz/l*h,n,ny/l,nz/l,e,j)});for(let j=0;j<13;j++)for(let e=0;e<3;e++){const o=s+j*4+e;m.tri(o,o+1,o+5);m.tri(o,o+5,o+4)}m.pop();
  if(i%2===0){m.push().RY(i*PI/12);m.set(M.GOLD,GO);bx(m,-.42,.42,72.6,73.7,11.2,12.35,'xXYZ');m.set(M.GLOSS,0x1a1d1f);m.quad([-.26,72.75,12.36],[.52,0,0],[0,.75,0],3);m.pop()}}
 // площадка и фонарик
 m.set(M.GOLD,GO);lat(m,[[4.15,85.2],[4.4,85.5],[4.4,85.95],[3.2,86.0]],32);m.set(M.METAL,[.55,.42,.2]);for(let i=0;i<32;i++){const a=i/32*2*PI;m.push().T(cos(a)*4.3,85.95,sin(a)*4.3);m.lathe([[.05,0],[.08,.6],[.04,1.4]],3);m.pop()}lat(m,[[4.22,87.35],[4.4,87.35],[4.4,87.5],[4.22,87.5],[4.22,87.35]],32);
 m.set(M.CONCRETE,LW);lat(m,[[2.75,86.0],[2.75,87.6],[2.9,87.75],[2.9,88.1],[2.1,88.15]],24);for(let i=0;i<8;i++){m.push().RY(i*PI/4);m.set(M.CONCRETE,LW);bx(m,-.98,.98,88.1,91.9,1.5,2.2,'xXZ');m.set(M.EMIT,0xe8c890,.14);m.quad([-.48,88.3,2.215],[.96,0,0],[0,2.3,0],4);const s=m.n;m.v(0,90.6,2.215,0,0,1,0,0);for(let j=0;j<=8;j++){const a=j/8*PI;m.v(cos(a)*.48,90.6+sin(a)*.48,2.215,0,0,1,0,0)}for(let j=0;j<8;j++)m.tri(s,s+1+j,s+2+j);m.pop();m.push().RY((i+.5)*PI/4);colon(m,0,88.1,2.55,.2,3.8,0);m.pop()}
 m.set(M.CONCRETE,LW);lat(m,[[2.3,91.85],[2.75,91.9],[2.75,92.2]],24);m.set(M.CONCRETE,DK);lat(m,[[2.75,92.2],[3.0,92.45],[2.95,92.7]],24);m.set(M.GOLD,GO);m.lathe([[2.95,92.7],[2.5,93.0],[2.35,94.0],[2.32,94.6],[2.15,95.5],[1.7,96.3],[1.0,96.95],[.42,97.25],[.32,97.6],[.42,97.7]],24);m.sphere(0,98.2,0,.52,14);
 cross(m,0,98.6,0,2.9,.13)}
function cross(m,x,y,z,h,t){m.push().T(x,y,z);m.set(M.GOLD,0xffcf6a);m.box(-t,0,-t,t,h,t,'xXzZY',9);m.box(-h*.33,h*.60,-t*.9,h*.33,h*.60+t*2,t*.9,'xXyYzZ',9);m.pop()}
function tower(m,R,x,z){m.push().T(x,0,z);const DK=DKC;// цоколь с балясинами
 const sq=(a,b=a)=>[[a,b],[-a,b],[-a,-b],[a,-b]];for(let k=0;k<4;k++){m.push().RY(k*PI/2);blk(m,R,-4.1,4.1,30.4,33.55,4.1,[[-1.35,1.35,31.9,33.2]],{top:.2});m.set(M.GLOSS,0x1a1d1e);m.quad([-1.35,31.9,3.75],[2.7,0,0],[0,1.3,0],3);m.set(M.CONCRETE,WL);for(let i=0;i<6;i++){m.push().T(-1.12+i*.45,31.9,3.95);m.lathe([[.13,0],[.17,.35],[.09,1.3]],4);m.pop()}
  // колонны по две на сторону, стена с аркой, рама и колокол
  for(const s of[-1,1])colon(m,s*2.75,33.95,3.6,.43,8.4,1,.10,.125);blk(m,R,-3.05,3.05,33.95,42.3,2.85,[[-1.63,1.63,34.8,41.3]],{h:1.05,l:1.7,top:.3});arch(m,0,1.63,34.8,39.67,2.85,.5,{n:10,f:.3,fh:.12,g:0});m.set(M.CONCRETE,MGC);for(const s of[-1,1])bx(m,s*2.1-.5,s*2.1+.5,39.4,39.75,2.85,3.05,'yYZxX');
  m.set(M.METAL,0x3c4142);for(const yy of[36.1,37.6,39.1])m.quad([-1.63,yy,2.4],[3.26,0,0],[0,.07,0],9);for(const xx of[-.8,.8])m.quad([xx-.035,34.8,2.4],[.07,0,0],[0,6.0,0],9);
  // фронтончик: тимпан, скаты
  m.set(M.CONCRETE,WL);m.fan([[-4.1,43.7],[4.1,43.7],[0,45.75]],3.95);for(const s of[-1,1]){const u=[-s*4.5,2.35,0],o=[s*4.5,43.45,0],l=hyp(4.5,2.35),nx=s*2.35/l,ny=4.5/l;const Q=(a,b,mt,c)=>{m.set(mt,c);s>0?m.quad([o[0]+nx*a[0],o[1]+ny*a[0],a[1]],[nx*(b[0]-a[0]),ny*(b[0]-a[0]),b[1]-a[1]],u,3):m.quad([o[0]+nx*a[0],o[1]+ny*a[0],a[1]],u,[nx*(b[0]-a[0]),ny*(b[0]-a[0]),b[1]-a[1]],3)};Q([0,3.9],[0,4.55],M.CONCRETE,DK);Q([0,4.55],[.42,4.75],M.CONCRETE,DK);Q([.42,4.75],[.46,2.2],M.TIN,CU)}m.pop()}
 const r=sq(3.95);ring(m,sq(4.1),[[0,33.5,.32,33.6,M.CONCRETE,DK],[.32,33.6,.32,33.88,M.CONCRETE,DK],[.32,33.88,-1.4,33.96,M.TIN,CU]],3);ring(m,r,[[-1.3,42.3,0,42.3,M.CONCRETE,MGC],[0,42.3,0,42.62,M.CONCRETE,WL],[0,42.62,0,43.0,M.STONE,FRC],[0,43.0,.30,43.12,M.CONCRETE,DK],[.30,43.12,.62,43.2,M.CONCRETE,DK],[.62,43.2,.62,43.55,M.CONCRETE,DK],[.62,43.55,-.5,43.62,M.TIN,CU]],3);
 // внутри темно, висит колокол
 m.set(M.METAL,0x4a4438);m.lathe([[1.05,36.9],[.98,37.05],[.72,37.8],[.6,38.7],[.35,39.1],[0,39.2]],12);
 ring(m,sq(3.0),[[0,44.2,0,46.1,M.CONCRETE,WL],[0,46.1,.5,46.25,M.CONCRETE,DK],[.5,46.25,.5,46.6,M.CONCRETE,DK],[.5,46.6,-1,46.75,M.TIN,CU]],3);
 m.set(M.GOLD,GO);m.lathe([[2.95,46.7],[2.95,47.0],[2.75,47.15],[2.72,47.7],[2.45,48.6],[1.9,49.4],[1.1,49.95],[.62,50.1],[.60,51.3],[.85,51.55],[.85,51.75],[.35,51.95],[.18,52.3]],24);m.sphere(0,52.75,0,.42,12);cross(m,0,53.1,0,1.9,.07);m.pop()}
// ── вечерняя подсветка: прожекторы на карнизах и у подножия, купол светится ──
export function glow(m){m.push().T(CX+ISA.c[0],0,ISA.c[1]).RY(ISA.a);const L=(x,y,z,i,c=0xffc98a)=>m.light(x,y,z,c,i,.35,{s:0});
 for(let i=0;i<12;i++){const a=(i+.5)*PI/6;L(sin(a)*21.5,63.5,cos(a)*21.5,170,0xffd39a);L(sin(a)*13.6,43.6,cos(a)*13.6,26,0xffc07a)}for(let i=0;i<6;i++){const a=i*PI/3;L(sin(a)*8.6,87.5,cos(a)*8.6,26,0xffd39a)}
 for(const s of[-1,1]){for(const x of[-34,-24,-11,0,11,24,34])L(x,3.2,s*(abs(x)<20?43.5:abs(x)<30?38.2:31.6),abs(x)<20?95:75);for(const z of[-22,-11,0,11,22])L(s*(abs(z)<20?52:46.6),3.2,z,85);for(const x of[-13,0,13])L(x,5,s*29.2,24,0xffbe7a);for(const x of[-34,34])L(x,25,s*29,26);L(0,26.2,s*42.6,40);for(const x of[-23.6,23.6])L(x,31.5,s*31.4,34)}m.pop()}
