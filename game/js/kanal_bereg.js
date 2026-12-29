// ─── Набережная канала Грибоедова у Дома Зингера ───
// Гранитная стенка, чугунные фонари, причал с прогулочными катерами, Итальянский мостик, фонари на проводах, машины у тротуара.
// Места и размеры сняты с панорам Гугла 2019–2021 годов
import {M,lerp,rng} from './mesh.js';import {bukvy,nadpis} from './zinger_niz.js';import {car} from './cars.js';
const PI=Math.PI,sin=Math.sin,cos=Math.cos,hyp=Math.hypot,abs=Math.abs,max=Math.max,min=Math.min,floor=Math.floor;
const sl=(a,b)=>{const v=sin(a*127.1+b*311.7)*43758.5453;return v-floor(v)},ss=(a,b,x)=>{x=max(0,min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
// оси вдоль канала: x на север, z на восток, y вверх. Западные — от решётки у Невского (z<0 к домам), восточные — от решётки напротив (z>0 к домам)
const zap=m=>m.push().T(1340.2,0,88.9).RY(1.3708),vost=m=>m.push().T(1363,0,63.7).RY(1.3742);
// где Итальянский мостик: плоскую ленту с карты вместо него не рисуем
export const ITAL=[1386.55,-97.55];

// ── стенка: шесть рядов гранитных блоков и карниз под решёткой. Оси берега из center.js: x вдоль, вода на −z; u0 — метры от начала линии, чтобы швы сходились ──
export function stenka(m,l,u0,CW){m.push().T(l,0,0).RY(PI);const h=.5,g=.007,st=1.46,u1=u0+l;m.set(M.STONE,0x5f5650);m.quad([0,CW,-.012],[l,0,0],[0,3.02,0],2.6);
 for(let j=0;j<6;j++){const of=(j&1)*.73+sl(j,3)*.2,at=k=>k*st+of+(sl(k,j)-.5)*.34;for(let k=floor((u0-of)/st)-1;at(k)<u1;k++){const a=max(at(k),u0),b=min(at(k+1),u1);if(b-a<.03)continue;const q=(.9+.17*sl(k*1.7,j+9))*[.6,.86,.97,1,1.02,1][j],w=sl(k,j+40);
  m.set(M.STONE,[.6*q,(.546-.012*w)*q,(.514-.03*w)*q]);m.quad([l-(b-u0)+g,CW+j*h+g,0],[b-a-2*g,0,0],[0,h-2*g,0],9)}}
 m.set(M.STONE,0xa59389);m.box(0,-.3,-.05,l,0,.14,'yYZ',2.2);
 // причальные кольца и стоки
 for(let k=Math.ceil(u0/9.9);k*9.9<u1-.2;k++){const x=l-(k*9.9-u0),y=CW+2.05;if(x<.2)continue;m.set(M.METAL,0x1b1c1d);m.box(x-.03,y,0,x+.03,y+.06,.06,'xXyYZ',9);m.tube(Array.from({length:8},(_,i)=>[x+cos(i/4*PI)*.1,y-.07+sin(i/4*PI)*.1,.055]),.012,3,true);if(k&1){m.set(M.SMOOTH,0x0d0c0b);m.quad([x+2.3,y+.12,.003],[.17,0,0],[0,.17,0],9)}}
 m.pop()}

// ── чугунный фонарь: гранёное основание, золотое кольцо, фонарик шире кверху. Верх 5,35 м ──
function fonarKan(m,x,z,sv=1){const CH=0x1c1d1e;m.push().T(x,0,z);m.set(M.METAL,CH);m.lathe([[.27,-.02],[.27,.12],[.21,.18],[.185,.34],[.18,.78],[.22,.85],[.22,.93],[.12,1.03],[.1,1.14],[.095,1.56],[.13,1.62],[.13,1.68]],10);m.set(M.GOLD,0xd9a640);m.lathe([[.085,1.68],[.125,1.72],[.125,1.83],[.085,1.87]],10);
 m.set(M.METAL,CH);m.lathe([[.07,1.87],[.055,2.85],[.085,2.9],[.085,2.98],[.05,3.04],[.04,4.02],[.075,4.1],[.1,4.17],[.045,4.24],[.13,4.34],[.14,4.4]],8);m.push().RY(PI/4);m.set(M.EMIT,0xffe6bd,.9);m.lathe([[.17,4.41],[.28,4.94]],4);m.set(M.METAL,CH);for(let k=0;k<4;k++){const a=k*PI/2,p=(r,y)=>[cos(a)*r,y,sin(a)*r];m.tube([p(.178,4.39),p(.29,4.95)],.015,3);m.tube([p(.29,4.97),p(.31,5.08),p(.27,5.13)],.012,3)}
 m.lathe([[.31,4.93],[.31,4.98],[.2,5.07],[.11,5.14],[.1,5.2],[.05,5.26],[.02,5.34],[0,5.37]],4);m.pop();if(sv)m.light(0,4.7,0,0xffc98a,15,.2);m.pop()}

// ── кирпичики для катеров: полоса вдоль обоих бортов и палуба ──
const bort=(m,X,A,B,out=1)=>{for(const e of[1,-1]){const s=m.n;X.forEach((x,i)=>{const a=A(x),b=B(x),p=X[max(0,i-1)],q=X[min(X.length-1,i+1)],nx=-(A(q)[1]-A(p)[1])/(q-p),ny=-(b[1]-a[1])/((b[0]-a[0])||1),l=hyp(nx,ny,1)*out;for(const[y,z]of[a,b])m.v(x,y,z*e,nx/l,ny/l,e/l,x,y)});for(let i=0;i<X.length-1;i++){const a=s+i*2;if(e*out>0){m.tri(a,a+2,a+3);m.tri(a,a+3,a+1)}else{m.tri(a,a+3,a+2);m.tri(a,a+1,a+3)}}}},
 pal=(m,X,y,w,up=1)=>{const s=m.n;for(const x of X)for(const e of[-1,1])m.v(x,y(x),e*w(x),0,up,0,x,e*w(x));for(let i=0;i<X.length-1;i++){const a=s+i*2;if(up>0){m.tri(a,a+1,a+3);m.tri(a,a+3,a+2)}else{m.tri(a,a+3,a+1);m.tri(a,a+2,a+3)}}},
 ryad=(a,b,n)=>Array.from({length:n+1},(_,i)=>lerp(a,b,i/n));
// ── прогулочный катер: белый борт, синий пояс, тёмно-красное дно, рубка под белой крышей, сзади открытые скамейки. x от кормы к носу, y от воды ──
function kater(m,x,z,CW,{L=15.7,w=1.62,k0=8.1,k1=14,sid=0x9a6c42}){m.push().T(x,CW,z);const WH=0xe9e8e2,hw=x=>x<1?w*(.93+.07*x):x<L-5.4?w:w*Math.pow(max(.0005,1-Math.pow((x-L+5.4)/5.4,2.3)),.62),top=x=>.86+.24*ss(k0-.7,k0+.3,x)+.3*ss(L-5,L,x),X=[...ryad(0,k0-.7,4),k0-.2,k0+.3,...ryad(k0+1.6,L-1.4,6),L-.8,L-.35,L-.08];
 m.set(M.SMOOTH,0x651d1a);bort(m,X,x=>[-.3,hw(x)*.88],x=>[.3+.1*ss(L-4,L,x),hw(x)*.95]);m.set(M.SMOOTH,WH);bort(m,X,x=>[.3+.1*ss(L-4,L,x),hw(x)*.95],x=>[top(x)-.12,hw(x)]);m.set(M.SMOOTH,0x2a52a8);bort(m,X,x=>[top(x)-.13,hw(x)+.035],x=>[top(x),hw(x)+.035]);pal(m,X,top,x=>hw(x)+.035);
 for(const[y0,y1,c]of[[-.3,.3,0x651d1a],[.3,.74,WH],[.74,.87,0x2a52a8]]){m.set(M.SMOOTH,c);m.quad([-.01,y0,-hw(0)-.02],[0,0,2*hw(0)+.04],[0,y1-y0,0],9)}
 // открытая палуба утоплена: поверх сплошной крышки кладём тёмное дно и внутренние борта
 const D=X.filter(x=>x<=k0-.2);m.set(M.SMOOTH,0x54231f);pal(m,D,x=>top(x)+.004,x=>hw(x)-.1);m.set(M.SMOOTH,WH);pal(m,X.filter(x=>x>k1-1.5),x=>top(x)+.004,x=>max(.01,hw(x)-.05));
 // скамейки рядами поперёк, спинки
 for(let i=0;i<7;i++){const q=.75+i*.97;if(q>k0-1)break;for(const e of[-1,1]){const a=e>0?.24:-w+.18,b=e>0?w-.18:-.24;m.set(M.SMOOTH,sid);m.box(q,1.2,a,q+.4,1.25,b,'xXYzZ',9);m.push().T(q,1.25,0).RZ(.16);m.box(-.05,.05,a,0,.24,b,'xXYzZ',9);m.box(-.05,.28,a,0,.46,b,'xXYzZ',9);m.pop();m.set(M.METAL,0x8d8f90);for(const g of[a+.1,b-.1])m.box(q+.05,.87,g-.02,q+.1,1.2,g+.02,'xXzZ',9)}}
 // белые поручни
 m.set(M.SMOOTH,WH);for(const y of[1.3,1.62])m.tube([[k0-.1,y,w-.02],[.5,y,w-.06],[.05,y,w*.75],[.05,y,-w*.75],[.5,y,-w+.06],[k0-.1,y,-w+.02]],.024,4);for(const e of[-1,1])for(let q=.5;q<k0;q+=1.25)m.box(q-.02,.86,e*(w-.05)-.02,q+.02,1.62,e*(w-.05)+.02,'xXzZ',9);for(const e of[-.5,.5])m.box(.03,.86,e-.02,.07,1.62,e+.02,'xXzZ',9);
 m.set(M.SMOOTH,0xb5352a);for(const e of[-1,1])m.tube(Array.from({length:8},(_,i)=>[.0,1.3+sin(i/4*PI)*.26,e*.95+cos(i/4*PI)*.26]),.055,4,true);
 // рубка
 const cw=x=>min(hw(x)-.1,w-.1),C=[k0,...ryad(k0+.3,k1,5)];m.set(M.SMOOTH,WH);bort(m,C,x=>[top(x),cw(x)],x=>[top(x)+.16,cw(x)]);m.set(M.GLOSS,0x20282b);bort(m,C,x=>[top(x)+.16,cw(x)],x=>[1.92,cw(x)-.03]);m.set(M.SMOOTH,WH);bort(m,C,x=>[1.92,cw(x)-.03],x=>[2.1,cw(x)-.03]);for(let i=0;i<=4;i++){const q=lerp(k0+.05,k1-.05,i/4),c=cw(q);for(const e of[-1,1])m.box(q-.05,1.1,e*c-.03,q+.05,2,e*c+.03,'xXzZ',9)}
 m.quad([k0,.87,-cw(k0)],[0,0,2*cw(k0)],[0,1.2,0],9);m.set(M.GLOSS,0x20282b);m.quad([k0-.01,.95,-.35],[0,0,.7],[0,1.05,0],9);{const c=cw(k1);m.set(M.GLOSS,0x2a3438);const s=m.n;for(const[a,b,d]of[[k1,top(k1)+.1,c],[k1,top(k1)+.1,-c],[k1+.4,2.05,-c+.15],[k1+.4,2.05,c-.15]])m.v(a,b,d,.96,-.28,0,d,b);m.tri(s,s+1,s+2);m.tri(s,s+2,s+3)}
 const Q=[k0-.2,...ryad(k0+.5,k1-.6,3),k1-.1,k1+.3,k1+.55],rw=x=>x<k1-.6?w-.04:(w-.04)*Math.sqrt(max(.12,1-Math.pow((x-k1+.6)/1.35,2)));m.set(M.SMOOTH,0xf0efea);pal(m,Q,()=>2.215,rw);pal(m,Q,()=>2.06,rw,-1);bort(m,Q,x=>[2.06,rw(x)],x=>[2.215,rw(x)]);m.quad([k0-.2,2.06,-rw(k0)],[0,0,2*rw(k0)],[0,.155,0],9);
 // карта каналов на крыше
 m.set(M.SMOOTH,0xa7c4d8);m.quad([k0+.55,2.222,w-.5],[k1-k0-1.6,0,0],[0,0,-2*w+1],9);m.set(M.SMOOTH,0x6f9cc0);for(const[a,b,c,d]of[[.9,.5,2.2,.12],[2.4,-.7,2.3,.1],[1.6,0,.14,1.3],[3.6,.2,.12,1.1]])m.quad([k0+a,2.226,b+d/2],[min(c,k1-k0-a-1.1),0,0],[0,0,-d],9);m.set(M.SMOOTH,WH);for(const e of[-1,1]){m.tube([[k0,2.22,e*(w-.12)],[k0+.1,2.42,e*(w-.12)],[k1-.5,2.42,e*(w-.12)],[k1-.2,2.22,e*(w-.22)]],.018,4);for(const q of[2,4])m.box(k0+q-.012,2.2,e*(w-.12)-.012,k0+q+.012,2.42,e*(w-.12)+.012,'xXzZ',9)}
 m.pop()}
// моторка под синим тентом
function motorka(m,x,z,CW){m.push().T(x,CW,z);const L=5.4,w=1.02,hw=x=>x<L-3?w:w*Math.pow(max(.0005,1-Math.pow((x-L+3)/3,2.2)),.62),X=[0,1.2,2.4,3.2,3.9,4.5,5,5.3,5.39],top=x=>.62+.16*ss(2,L,x);m.set(M.SMOOTH,0x2b3140);bort(m,X,x=>[-.2,hw(x)*.8],x=>[.2,hw(x)*.93]);m.set(M.SMOOTH,0xdcdcd8);bort(m,X,x=>[.2,hw(x)*.93],x=>[top(x),hw(x)]);m.quad([0,-.2,-w],[0,0,2*w],[0,.82,0],9);m.set(M.SMOOTH,0x1c2740);const gr=x=>top(x)+.12+.62*ss(.2,2.2,x)*(1-ss(2.6,5,x));bort(m,X,x=>[top(x),hw(x)+.02],x=>[gr(x),.03]);m.pop()}

// ── четырёхугольник по точкам, виден с обеих сторон ──
const list4=(m,P)=>{const[a,b,c]=P,u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=hyp(...n)||1;for(const e of[1,-1]){const s=m.n;for(const p of P)m.v(...p,n[0]/l*e,n[1]/l*e,n[2]/l*e,p[0],p[1]);for(let i=1;i<P.length-1;i++)e>0?m.tri(s,s+i,s+i+1):m.tri(s,s+i+1,s+i)}};
// решётка с двух сторон вдоль ломаной
const zabor=(m,P,h,c,k)=>{m.set(M.GRATE,c,(k+.5)/255);for(let i=0;i<P.length-1;i++)for(const[a,b]of[[P[i],P[i+1]],[P[i+1],P[i]]])m.quad(a,[b[0]-a[0],b[1]-a[1],b[2]-a[2]],[0,h,0],9,[0,0]);m.set(M.METAL,c);m.tube(P.map(([x,y,z])=>[x,y+h,z]),.024,4);for(const[x,y,z]of P)m.box(x-.025,y,z-.025,x+.025,y+h,z+.025,'xXzZ',9)};
// ── причал «Прогулки по рекам и каналам»: зелёный навес с фестонами, будка, крутая лестница с набережной ──
function prichal(m){const GR=0x3b433b,PL=-2.55;m.set(M.PLANK,0x6d655a);m.box(1.2,PL-.3,-3.6,14.4,PL,-.2,'xXYz',2);m.set(M.SMOOTH,0x2f3631);m.box(1.2,PL-.75,-3.5,14.4,PL-.3,-.3,'xXz',9);
 zabor(m,[[4.5,PL,-3.5],[7.2,PL,-3.5],[9.9,PL,-3.5]],1,GR,4);zabor(m,[[11.6,PL,-3.5],[14.3,PL,-3.5],[14.3,PL,-.3]],1,GR,4);
 // навес
 {const ZN=0x33504a,x0=7.6,x1=13.6,z0=-3.2,z1=-.6,y=-.2,A=[x0,y,z0],B=[x1,y,z0],C=[x1,y,z1],D=[x0,y,z1],E=[x0+.7,.27,-1.9],F=[x1-.7,.27,-1.9];m.set(M.METAL,GR);for(const x of[x0+.12,(x0+x1)/2,x1-.12])for(const z of[z0+.1,z1-.1])m.box(x-.03,PL,z-.03,x+.03,y,z+.03,'xXzZ',9);m.set(M.SMOOTH,ZN);list4(m,[A,E,F,B]);list4(m,[C,F,E,D]);list4(m,[D,E,A]);list4(m,[B,F,C]);
  // фестоны
  for(const[p,q]of[[A,B],[B,C],[C,D],[D,A]]){const l=hyp(q[0]-p[0],q[2]-p[2]),n=Math.round(l/.3);for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,g=(t,h)=>[lerp(p[0],q[0],t),y-h,lerp(p[2],q[2],t)];list4(m,[g(a,0),g(b,0),g(b,.13),g(lerp(a,b,.72),.2),g(lerp(a,b,.28),.2),g(a,.13)])}}
  m.set(M.SMOOTH,0x2a2d2a);m.box(8.4,PL,-1.5,12.6,PL+1.9,-1.35,'z',9);m.set(M.SMOOTH,0x8f6a35);m.box(8.1,PL,-2.4,8.9,PL+.95,-1.8,'xXYz',9)}
 // будка, наверху площадка вровень с набережной
 m.set(M.SMOOTH,0x4a4f45);m.box(2.1,PL,-3,4.1,.12,-.35,'xXz',9);m.set(M.SMOOTH,0x5d6056);m.box(1.85,.12,-3.25,4.4,.22,-.05,'xXyYz',9);m.set(M.SMOOTH,0xcfcfc4);m.box(2.42,-.98,-3.05,3.68,-.1,-3,'xXyYz',9);m.set(M.GLOSS,0x39423f);m.quad([3.61,-.91,-3.06],[-1.12,0,0],[0,.74,0],9);m.set(M.SMOOTH,0xdedfda);m.box(2.05,-.95,-2.5,2.1,-.25,-2.1,'x',9);
 zabor(m,[[1.9,.22,-.1],[1.9,.22,-3.2],[4.35,.22,-3.2],[4.35,.22,-1.2]],1.02,GR,4);m.set(M.SMOOTH,0x7d7468);m.box(3.2,.45,-3.27,4,1.2,-3.23,'xXyYz',9);
 // вывески: лицом к тому берегу
 m.set(M.SMOOTH,0xe6e5df);list4(m,[[1.86,-.12,-3.3],[1.86,.92,-3.3],[2.5,.92,-3.3],[2.5,-.12,-3.3],[2.18,-.3,-3.3]]);m.set(M.METAL,0x3a3f3a);for(const x of[2.45,3.75])m.box(x-.025,.2,-.12,x+.025,2.95,-.07,'xXzZ',9);m.set(M.SMOOTH,0xe6e5df);m.box(2.4,2.15,-.16,3.8,2.95,-.12,'xXyYzZ',9);
 m.push().T(3.1,0,-.165).RY(PI);m.set(M.SMOOTH,0xc03a34);nadpis(m,'ПРОГУЛКИ',-.62,.62,2.6,.24,0,.2);m.set(M.SMOOTH,0x2f4f9c);nadpis(m,'ПО РЕКАМ И КАНАЛАМ',-.62,.62,2.3,.13,0,.2);m.pop();m.push().T(2.18,0,-3.305).RY(PI);m.set(M.SMOOTH,0xc03a34);nadpis(m,'ПРОГУЛКИ',-.27,.27,.68,.13,0,.2);nadpis(m,'И ЭКСКУРСИИ',-.27,.27,.48,.1,0,.2);m.set(M.SMOOTH,0x2f4f9c);nadpis(m,'ВОДНЫЕ',-.24,.24,.27,.12,0,.2);nadpis(m,'КАНАЛЫ',-.22,.22,.08,.11,0,.2);m.pop();
 // лестница вниз на север
 m.set(M.METAL,GR);const n=10,X0=4.4,X1=7.15,Y0=.2,Y1=PL;for(let i=0;i<n;i++){const x=lerp(X0,X1,(i+.5)/n),y=lerp(Y0,Y1,(i+1)/n);m.box(x-.15,y,-1.15,x+.15,y+.04,-.35,'xyYz',9)}{const l=hyp(X1-X0,Y0-Y1),a=Math.atan2(Y1-Y0,X1-X0);for(const z of[-1.18,-.32]){m.push().T(X0,Y0,z).RZ(a);m.box(0,-.16,-.025,l,.06,.025,'yYzZ',9);m.pop();m.tube([[X0,Y0+.95,z],[X1,Y1+.95,z]],.022,4);for(const t of[0,.33,.66,1])m.box(lerp(X0,X1,t)-.02,lerp(Y0,Y1,t),z-.02,lerp(X0,X1,t)+.02,lerp(Y0,Y1,t)+.95,z+.02,'xXzZ',9)}}
 m.light(10.6,-.55,-1.9,0xffd9a0,4,.2);
 // круглый знак «якорь перечёркнут» на стенке
 m.push().T(-10.3,-.95,-.03).RY(PI);const kr=(r,z,c)=>{m.set(M.SMOOTH,c);const s=m.n;m.v(0,0,z,0,0,1,0,0);for(let i=0;i<18;i++)m.v(cos(i/9*PI)*r,sin(i/9*PI)*r,z,0,0,1,cos(i/9*PI),sin(i/9*PI));for(let i=0;i<18;i++)m.tri(s,s+1+i,s+1+(i+1)%18)};kr(.31,.02,0x2a2a2a);kr(.285,.024,0xe4e3dd);m.set(M.SMOOTH,0x2a2a2a);const P=(p,r)=>m.tube(p.map(([x,y])=>[x,y,.028]),r,3);P([[0,-.17],[0,.13]],.018);P([[-.09,.08],[.09,.08]],.016);P([[-.14,-.06],[-.1,-.14],[0,-.18],[.1,-.14],[.14,-.06]],.018);P(Array.from({length:7},(_,i)=>[cos(i/3*PI)*.035,.165+sin(i/3*PI)*.035]),.012);m.pop()}

// ── Итальянский мостик: пологая зелёная арка, решётка, на концах фонари на завитках ──
function mostik(m){const L=16.83,W=1.9,ZL=0x24403a,y=x=>.12+.5*(1-(2*x/L-1)**2),n=(x)=>-1.35+1.35*(1-(2*x/L-1)**2),X=ryad(0,L,10);m.push().T(1378.35,0,-99.2).RY(-.1974);m.set(M.ASPHALT,0x9a9690);pal(m,X,y,()=>W);m.set(M.METAL,ZL);
 bort(m,X,x=>[n(x),W],x=>[y(x)+.06,W]);bort(m,X,x=>[y(x)-.02,W+.1],x=>[y(x)+.1,W+.1]);pal(m,X,x=>y(x)+.1,()=>W+.1);m.set(M.ASPHALT,0x9a9690);pal(m,X,x=>y(x)+.104,()=>W-.06);m.set(M.METAL,0x182a26);pal(m,X,n,()=>W,-1);
 for(const e of[-1,1])zabor(m,X.map(x=>[x,y(x)+.08,e*W]),1.05,ZL,4);
 for(const e of[-1,1])for(const g of[0,1]){const x=g?L+.1:-.1,s=g?-1:1;m.push().T(x,0,e*(W+.35));m.set(M.METAL,ZL);m.lathe([[.34,-.02],[.34,.16],[.26,.24],[.22,.9],[.27,1],[.27,1.1],[.12,1.2],[.08,1.5],[.06,3.4],[.1,3.5],[.05,3.6],[.045,4.3]],8);m.tube([[0,4.25,0],[s*.05,4.7,0],[s*.32,5.02,0],[s*.66,4.95,0],[s*.82,4.62,0],[s*.7,4.4,0],[s*.55,4.5,0]],.035,4);m.tube([[0,3.9,0],[-s*.1,4.4,0],[-s*.35,4.62,0],[-s*.52,4.45,0],[-s*.42,4.28,0]],.025,4);m.push().T(s*.72,3.65,0).RY(PI/4);m.set(M.EMIT,0xffe6bd,.9);m.lathe([[.12,0],[.22,.42]],4);m.set(M.METAL,ZL);m.lathe([[.25,.41],[.25,.46],[.1,.6],[.03,.7],[.02,.95]],4);m.lathe([[0,-.1],[.09,-.05],[.13,0]],4);m.pop();m.pop()}
 m.pop()}

// ── над мостовой: поперечные растяжки с фонарями, четыре провода вдоль набережной и паутина между крышами ──
const LF=[[27.4,5.3,7.4],[52.3,5.1,7],[79.1,5.7,8.4],[102.4,6,8.4],[132.5,5.7,8.4],[167.2,5.7,8.4]];
function provoda(m){const nit=(P,r)=>{m.set(M.WIRE,0x17191c,r/.05);m.tube(P,r,3)};
 for(const[s,w,H]of LF){nit([[s-.4,H+2.4,-13.5],[s-.2,H+1.1,-9.6],[s,H+.42,-w],[s,H+.42,-w+1.4],[s+.1,H+.75,3],[s+.3,H+2,18],[s+.5,H+4.2,33]],.013);m.set(M.METAL,0x15171a);m.box(s-.02,H+.36,-w+.12,s+.02,H+.4,-w+1.4,'xXyYzZ',9);for(let i=0;i<4;i++)m.box(s-.025,H+.4,-w+.3+i*.3-.025,s+.025,H+.52,-w+.3+i*.3+.025,'xXYzZ',9);
  m.box(s-.015,H+.12,-w-.015,s+.015,H+.42,-w+.015,'xXzZ',9);m.push().T(s,H,-w);m.set(M.METAL,0x4a4d4e);m.lathe([[.13,-.02],[.13,.1],[.06,.14],[0,.15]],8);m.set(M.SMOOTH,0xb9b8b1);m.lathe([[.21,-.3],[.135,-.02]],8);m.set(M.EMIT,0xffe6bd,.9);{const q=m.n;m.v(0,-.31,0,0,-1,0,0,0);for(let i=0;i<8;i++)m.v(cos(i/4*PI)*.2,-.3,sin(i/4*PI)*.2,0,-1,0,cos(i/4*PI),sin(i/4*PI));for(let i=0;i<8;i++)m.tri(q,q+1+i,q+1+(i+1)%8)}m.pop();m.light(s,H-.5,-w,0xffcf98,26,.25)}
 // провода вдоль: провисают между растяжками
 nit([[1,10.4,-13.6],[1,9.5,-4],[1.5,11,33]],.013);for(let i=0;i<4;i++){const d=.3+i*.3,P=[[-14,9.9,-4.9+d]];P.push([1,9.62,-5+d]);let a=P[1];for(const[s,w,H]of LF){const q=[s,H+.52,-w+d];P.push([(a[0]+q[0])/2,(a[1]+q[1])/2-.22,(a[2]+q[2])/2],q);a=q}P.push([200,8.9,-5.5+d],[240,9.2,-5.5+d],[300,9.2,-5.5+d]);nit(P,.009)}
 for(const[a,b]of[[[107,17.8,-13],[40,21.6,33]],[[107,17.8,-13],[52,21.4,33]],[[107,17.4,-13],[63,21.4,33.4]],[[108,17.4,-13],[80,20.6,33.4]],[[108,17,-13],[97,17,33.2]],[[70,22,-13.4],[112,22.6,33]],[[92,14.6,-13.2],[118,22.6,33]],[[60,22,-13.4],[84,20.6,33.3]],[[118,17.4,-12.9],[128,16.4,34]],[[45,25,-13.5],[70,21.2,33.4]]])nit([a,[lerp(a[0],b[0],.33),lerp(a[1],b[1],.33)-1,lerp(a[2],b[2],.33)],[lerp(a[0],b[0],.66),lerp(a[1],b[1],.66)-1,lerp(a[2],b[2],.66)],b],.008)}

// бетонная урна с рёбрами
function urna(m,x,z){m.push().T(x,0,z);m.set(M.CONCRETE,0xa8a196);m.box(-.23,0,-.23,.23,.34,.23,'xXzZ',9);m.box(-.27,.34,-.27,.27,.78,.27,'xXyYzZ',9);m.set(M.SMOOTH,0x1b1a18);m.quad([-.2,.785,.2],[.4,0,0],[0,0,-.4],9);m.set(M.CONCRETE,0x7c766c);for(let k=0;k<4;k++){m.push().RY(k*PI/2);for(let i=0;i<5;i++)m.quad([-.21+i*.098,.38,.273],[.03,0,0],[0,.34,0],9);m.pop()}m.pop()}
// ── всё вместе ──
export function bereg(m,CX,CW){
 m.begin('Невский канал фонари','cen');m.push().T(CX,0,0);vost(m);[-7.6,9.7,27.8,46.1,65.8,83.7,101.6,119.5,137.4].forEach(s=>fonarKan(m,s,7.3));m.pop();zap(m);for(const s of[29.4,68.7,101.8])urna(m,s,-.72);m.pop();m.pop();m.end();
 m.begin('Невский канал причал','cen');m.push().T(CX,0,0);vost(m);prichal(m);motorka(m,-6.2,-1.75,CW);m.pop();m.pop();m.end();
 m.begin('Невский канал катера','cen');m.push().T(CX,0,0);vost(m);kater(m,13.9,-6.3,CW,{});kater(m,14.3,-2.2,CW,{sid:0x2f62bb});kater(m,-1.6,-6.1,CW,{L:13.6,k0:6,k1:11.9});m.pop();m.pop();m.end();
 m.begin('Невский канал мостик','cen');m.push().T(CX,0,0);mostik(m);m.pop();m.end();
 m.begin('Невский канал провода','cen');m.push().T(CX,0,0);zap(m);provoda(m);m.pop();m.pop();m.end();
 // машины: у решётки носом к Невскому, у домов — кто как встал
 m.begin('Невский канал машины','cen');m.push().T(CX,-.13,0);zap(m);const R=rng(1919);for(const[s,z,d,c,k]of[[26.5,-3.4,PI,0x17191b,1],[44.6,-3.45,PI,0x1b1c1e,4],[57.4,-3.45,PI,0x1d2c55,4],[70.5,-3.4,PI,0x8f9396,7],[88.3,-3.45,PI,0xd9dad6,4],[104.6,-3.4,PI,0x30343a,7],[64.5,-8.55,0,0x18191b,4],[111,-8.5,PI,0x6b1f22,1]])car(m,R,s,z,d,c,k,{seed:s});m.pop();m.pop();m.end()}
