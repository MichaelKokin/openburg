// ─── Кирпичики для стен по панорамам: проёмы, тяги, окна, балконы, маркизы, трубы ───
// Стена строится в своих осях, метры: x вдоль стены слева направо, если стоять перед домом, y вверх, z на улицу
import {M,lerp} from './mesh.js';import {list} from './zinger_niz.js';
const PI=Math.PI,sin=Math.sin,cos=Math.cos,hyp=Math.hypot,abs=Math.abs,max=Math.max,min=Math.min;
// контур проёма: слева снизу, через верх, направо вниз; ry — подъём арки, 0 — прямой верх
export const kont=(x,r,y0,yc,ry=0,n=8)=>ry?[[x-r,y0],...Array.from({length:n+1},(_,i)=>{const a=PI*(1-i/n);return[x+r*cos(a),yc+ry*sin(a)]}),[x+r,y0]]:[[x-r,y0],[x-r,yc],[x+r,yc],[x+r,y0]];
// полоса между двумя контурами лицом на улицу
export function lic(m,A,B,z){const s=m.n;for(let i=0;i<A.length;i++)for(const[x,y]of[A[i],B[i]])m.v(x,y,z,0,0,1,x,y);for(let i=0;i<A.length-1;i++){const a=s+i*2;m.tri(a,a+2,a+3);m.tri(a,a+3,a+1)}}
// бок контура между z0 (ближе к улице) и z1: k=1 смотрит внутрь проёма, −1 наружу
export function bok(m,P,z0,z1,k=1){if(P.length>7){// дуга: гладкая, вершины общие
  const s=m.n,N=P.length;let L=0;for(let i=0;i<N;i++){const a=P[max(0,i-1)],b=P[min(N-1,i+1)],l=hyp(b[0]-a[0],b[1]-a[1])||1,nx=(b[1]-a[1])/l*k,ny=(a[0]-b[0])/l*k;if(i)L+=hyp(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);for(const z of[z0,z1])m.v(P[i][0],P[i][1],z,nx,ny,0,z,L)}for(let i=0;i<N-1;i++){const a=s+i*2;if(k>0){m.tri(a,a+1,a+3);m.tri(a,a+3,a+2)}else{m.tri(a,a+3,a+1);m.tri(a,a+2,a+3)}}return}
 let L=0;for(let i=0;i<P.length-1;i++){const[a,b]=P[i],[c,d]=P[i+1],l=hyp(c-a,d-b);if(l<1e-4)continue;const nx=(d-b)/l*k,ny=(a-c)/l*k,s=m.n;m.v(a,b,z0,nx,ny,0,z0,L);m.v(a,b,z1,nx,ny,0,z1,L);m.v(c,d,z1,nx,ny,0,z1,L+l);m.v(c,d,z0,nx,ny,0,z0,L+l);L+=l;if(k>0){m.tri(s,s+1,s+2);m.tri(s,s+2,s+3)}else{m.tri(s,s+2,s+1);m.tri(s,s+3,s+2)}}}
// полоса стены y0..y1 с дырами [слева, справа, низ, верх]
export function pole(m,x0,x1,y0,y1,H=[],z=0,t=1.5){const q=(a,b,c,d)=>{if(b-a>.02&&d-c>.02)m.quad([a,c,z],[b-a,0,0],[0,d-c,0],t)};let x=x0;for(const[a,b,c,d]of[...H].sort((p,q)=>p[0]-q[0])){q(x,a,y0,y1);q(a,b,y0,min(y1,c));q(a,b,max(y0,d),y1);x=b}q(x,x1,y0,y1)}
// уголки стены над аркой
export function ugly(m,x,r,yc,ry,z=0,n=5){for(const e of[0,1]){const s=m.n,yt=yc+ry;m.v(x+(e?r:-r),yt,z,0,0,1,x+(e?r:-r),yt);for(let i=0;i<=n;i++){const a=PI*(e?.5-.5*i/n:1-.5*i/n),X=x+r*cos(a),Y=yc+ry*sin(a);m.v(X,Y,z,0,0,1,X,Y)}for(let i=0;i<n;i++)m.tri(s,s+1+i,s+2+i)}}
// тяга: профиль [вылет, высота] снизу вверх тянется от x0 до x1; k0, k1 — срез на углах дома, c0, c1 — закрыть торцы
export function tyaga(m,x0,x1,P,{k0=0,k1=0,c0=0,c1=0,t=2.4}={}){const n=max(1,Math.ceil((x1-x0)/t));for(let i=0;i<P.length-1;i++){const[a,b]=P[i],[c,d]=P[i+1],l=hyp(c-a,d-b);if(l<1e-4)continue;const ny=(a-c)/l,nz=(d-b)/l,s=m.n;for(const[z,y,v]of[[a,b,0],[c,d,l]])for(let j=0;j<=n;j++){const x=lerp(x0-k0*z,x1+k1*z,j/n);m.v(x,y,z,0,ny,nz,x,b+v)}for(let j=0;j<n;j++){const q=s+j;m.tri(q,q+1,q+n+2);m.tri(q,q+n+2,q+n+1)}}
 for(const[on,x,e]of[[c0,x0,-1],[c1,x1,1]])if(on)for(let i=0;i<P.length-1;i++){const[a,b]=P[i],[c,d]=P[i+1];if(d-b<.004)continue;const s=m.n;for(const[z,y]of[[0,b],[a,b],[c,d],[0,d]])m.v(x,y,z,e,0,0,z,y);if(e<0){m.tri(s,s+1,s+2);m.tri(s,s+2,s+3)}else{m.tri(s,s+2,s+1);m.tri(s,s+3,s+2)}}}
// рамка: наружный прямоугольник, ширина, вылет
export function ramka(m,x0,y0,x1,y1,w,z){const p=(d)=>[[x0+d,y0+d],[x0+d,y1-d],[x1-d,y1-d],[x1-d,y0+d],[x0+d,y0+d]];lic(m,p(w),p(0),z);bok(m,p(w),z,0,1);bok(m,p(0),z,0,-1)}
// лепные листья веером: углы в долях π
export const veer=(m,x,y,z,a0,a1,n,r0,l,w,h=.07)=>{m.push().T(x,y,z);for(let i=0;i<n;i++){const t=n>1?i/(n-1):.5;list(m,lerp(a0,a1,t)*PI,r0,l*(1-.3*abs(t-.5)*2),w,.01,h,h*.4)}m.pop()};
// завиток: лента с ребром закручена спиралью; a0 и turn в долях π, t — половина ширины ленты
export function zav(m,x,y,z,r,a0,turn,sg,t){const n=max(6,Math.round(abs(turn)*5.5)),s=m.n;for(let i=0;i<=n;i++){const q=i/n,a=(a0+turn*q)*PI,R=r*(1-.74*q),c=cos(a),d=sin(a),w=t*(1.25-.45*q),h=z+w*1.5;m.v(x+c*(R+w),y+d*(R+w),z-.01,c,d,.45,R,q);m.v(x+c*R,y+d*R,h,0,0,1,R,q);m.v(x+c*(R-w),y+d*(R-w),z-.01,-c,-d,.45,R,q)}for(let i=0;i<n;i++)for(const k of[0,1]){const a=s+i*3+k,b=a+1,c=a+3,d=a+4;if(turn>0){m.tri(a,c,d);m.tri(a,d,b)}else{m.tri(a,d,c);m.tri(a,b,d)}}}
// гирлянда: толстая неровная нитка через точки
export const gir=(m,P,r,k=5)=>{const o=[];for(let i=0;i<P.length-1;i++)for(let j=0;j<3;j++)o.push(P[i].map((v,q)=>lerp(v,P[i+1][q],j/3)));o.push(P[P.length-1]);m.tube(o,t=>r*(.62+.5*abs(sin(t*PI*k))),4)};
// ── окна ──
// стекло с комнатой за ним: r — половина ширины; лавка внизу — большая светлая комната
export const steklo=(m,x,r,y0,y1,z,R,shop)=>{m.set(M.WIN,[R(),R(),R()],shop?1:R()<.42?.45+.5*R():.2);m.quad([x-r,y0,z],[2*r,0,0],[0,y1-y0,0],9,[-r,0])};
export function rama(m,x,r,y0,y1,c,z=-.2,f=.065,sr=1){m.set(M.SMOOTH,c);const h=z+.06;m.box(x-r,y0,z,x-r+f,y1,h,'XZ',9);m.box(x+r-f,y0,z,x+r,y1,h,'xZ',9);m.box(x-r+f,y1-f,z,x+r-f,y1,h,'yZ',9);m.box(x-r+f,y0,z,x+r-f,y0+f,h,'YZ',9);if(sr)m.box(x-.04,y0+f,z,x+.04,y1-f,h,'xXZ',9)}

// ── то же для целых домов ──
// стена между двумя точками плана: a — левый конец, если стоять перед домом; возвращает длину
export const stena=(m,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1];m.push().T(a[0],0,a[1]).RY(-Math.atan2(dz,dx));return hyp(dx,dz)};
// выпуклый камень: точки против часовой, лицо на z1 уже подошвы на f
export function prizma(m,P,z0,z1,f=0){const n=P.length,I=P.map((p,i)=>{if(!f)return p;const a=P[(i+n-1)%n],b=P[(i+1)%n],l=hyp(p[0]-a[0],p[1]-a[1])||1,k=hyp(b[0]-p[0],b[1]-p[1])||1,x=-(p[1]-a[1])/l,y=(p[0]-a[0])/l,u=-(b[1]-p[1])/k,v=(b[0]-p[0])/k,q=f/max(.4,1+x*u+y*v);return[p[0]+(x+u)*q,p[1]+(y+v)*q]});
 let s=m.n;for(const[x,y]of I)m.v(x,y,z1,0,0,1,x,y);for(let i=1;i<n-1;i++)m.tri(s,s+i,s+i+1);const h=z1-z0;let L=0;for(let i=0;i<n;i++){const j=(i+1)%n,[a,b]=P[i],[c,d]=P[j],l=hyp(c-a,d-b);if(l<1e-3)continue;const q=hyp(h,f)||1,nx=(d-b)/l*h/q,ny=-(c-a)/l*h/q,nz=f/q;s=m.n;m.v(a,b,z0,nx,ny,nz,L,0);m.v(c,d,z0,nx,ny,nz,L+l,0);m.v(I[j][0],I[j][1],z1,nx,ny,nz,L+l,h);m.v(I[i][0],I[i][1],z1,nx,ny,nz,L,h);L+=l;m.tri(s,s+1,s+2);m.tri(s,s+2,s+3)}}
export const kam=(m,x0,x1,y0,y1,z,f=.05,z0=0)=>prizma(m,[[x0,y0],[x1,y0],[x1,y1],[x0,y1]],z0,z,f);
// клин в кольце вокруг арки: углы в долях π, от края проёма на d0 до d1
export const klin=(m,x,yc,r,ry,a0,a1,d0,d1,z,f=0,z0=0)=>{const p=(a,d)=>[x+cos(a*PI)*(r+d),yc+sin(a*PI)*(ry+d)];prizma(m,[p(a0,d0),p(a0,d1),p(a1,d1),p(a1,d0)],z0,z,f)};
// стена в гладкий руст: как pole, но с канавками через h метров, считая от yy
export function rustP(m,x0,x1,y0,y1,H=[],{h=.45,z=0,d=.035,yy=y0,t=2.4}={}){const pr=(c,e)=>{const P=[[z,c]];for(let k=Math.floor((c-yy)/h)+1;yy+k*h<e-.05;k++){const y=yy+k*h;if(y<c+.05)continue;P.push([z,y-d*.8],[z-d,y],[z,y+d*.8])}P.push([z,e]);return P},q=(a,b,c,e)=>{if(b-a>.02&&e-c>.02)tyaga(m,a,b,pr(c,e),{t})};let x=x0;for(const[a,b,c,e]of[...H].sort((p,q)=>p[0]-q[0])){q(x,a,y0,y1);q(a,b,y0,min(y1,c));q(a,b,max(y0,e),y1);x=b}q(x,x1,y0,y1)}
// плоская рама для окон подальше: кольцо, средник и перекладина; t — высота перекладины в долях
export function ramaP(m,x,r,y0,yc,ry,c,z,{f=.07,s=1,t=.68}={}){m.set(M.SMOOTH,c);const H=yc+ry-y0,q=(a,b,w,h)=>m.quad([a,b,z],[w,0,0],[0,h,0],9);lic(m,kont(x,r-f,y0,yc-(ry?0:f),ry&&max(.02,ry-f),6),kont(x,r,y0,yc,ry,6),z);q(x-r+f,y0,2*(r-f),f);if(t)q(x-r+f,y0+H*t-.035,2*(r-f),.07);if(s)q(x-.035,y0+f,.07,(t?H*t-.035:H-f)-f)}
// рама с брусками, для окон рядом: средник до перекладины
export function ramaT(m,x,r,y0,y1,c,z=-.2,t=.72,f=.075){rama(m,x,r,y0,y1,c,z,f,0);const y=lerp(y0,y1,t),h=z+.06;m.box(x-.05,y0+f,z,x+.05,y,h,'xXZ',9);m.box(x-r+f,y,z,x+r-f,y+.08,h+.01,'yYZ',9)}
// арочная рама
export function ramaA(m,x,r,y0,yc,ry,c,z=-.2,t=.62,f=.07){m.set(M.SMOOTH,c);const h=z+.06,A=kont(x,r-f,y0,yc,ry-f);lic(m,A,kont(x,r,y0,yc,ry),h);bok(m,A,h,z);const y=lerp(y0,yc+ry,t);m.box(x-.045,y0,z,x+.045,y,h,'xXZ',9);m.box(x-r+f,y,z,x+r-f,y+.08,h+.01,'yYZ',9);m.box(x-r+f,y0,z,x+r-f,y0+f,h,'YZ',9)}
// сандрик: '-' полка, '^' треугольник, 'o' лучок; y — низ, w — половина ширины
export function sandrik(m,x,y,w,k='-',{h=.62,z=.24}={}){m.box(x-w+.07,y,0,x+w-.07,y+.1,z*.55,'xXyZ',9);m.box(x-w,y+.1,0,x+w,y+.2,z,'xXyYZ',9);
 if(k==='^'){const s=m.n;for(const[a,b]of[[x-w,y+.2],[x+w,y+.2],[x,y+h]])m.v(a,b,.05,0,0,1,a,b);m.tri(s,s+1,s+2);const an=Math.atan2(h-.2,w),l=hyp(h-.2,w);for(const e of[0,1]){m.push().T(x+(e?w:-w),y+.2,0).RZ(e?PI-an:an);m.box(0,e?-.11:0,0,l+.02,e?0:.11,z,'yYZ',9);m.pop()}}
 else if(k==='o'){const P=kont(x,w-.13,y+.2,y+.21,h-.34,6),Q=kont(x,w,y+.2,y+.21,h-.2,6);lic(m,P,Q,z);bok(m,P,z,.05);bok(m,Q,z,0,-1);const s=m.n;m.v(x,y+.2,.05,0,0,1,x,y+.2);for(const[a,b]of P)m.v(a,b,.05,0,0,1,a,b);for(let i=0;i<P.length-1;i++)m.tri(s,s+2+i,s+1+i)}}
// окно целиком: стекло, рама, откосы, наличник, подоконник, сандрик
export function okno(m,x,R,o){const{r=.5,y0,y1,ry=0,z=-.2,rc=0x54473c,tc=0xe2dfd6,n=.2,nz=.06,pod=1,san,sy=.3,sw,sh,shop=0,tl=1}=o,yc=y1-ry,A=kont(x,r,y0,yc,ry,6);steklo(m,x,r,y0,y1,z,R,shop);ramaP(m,x,r,y0,yc,ry,rc,z+.04,o);m.set(M.PLASTER,tc);bok(m,A,n?nz:0,z);if(n){const B=kont(x,r+n,y0,yc+(ry?0:n),ry&&ry+n,6);lic(m,A,B,nz);if(tl)bok(m,B,nz,0,-1)}
 if(pod)m.box(x-r-n-.05,y0-.13,0,x+r+n+.05,y0,nz+.1,'xXyYZ',9);if(san)sandrik(m,x,y1+(ry?0:n)+sy,sw??r+n+.12,san,{h:sh})}
// ряд сухариков или модульонов под карнизом
export function modul(m,x0,x1,y0,y1,z,st,w,z0=0){const n=max(1,Math.round((x1-x0)/st)),d=(x1-x0)/n;for(let i=0;i<n;i++){const x=x0+d*(i+.5);m.box(x-w/2,y0,z0,x+w/2,y1,z,'xXyZ',9)}}
// водосточная труба с воронкой и хомутами
export function truba(m,x,y0,y1,c=0xcfccc2,z=.17,r=.075){m.set(M.SMOOTH,c);m.tube([[x,y0,z+.2],[x,y0+.25,z],[x,y1-1.1,z],[x,y1-.4,z+.2],[x,y1,z+.55]],r,6);for(let y=y0+1.6;y<y1-1.6;y+=3.1)m.cyl(x,y,z,r+.02,.05,6,r+.02,false)}
// железный балкон: плита, кронштейны, решётка с двух сторон; k — рисунок решётки
export function balkonZh(m,x0,x1,y,w,{h=.92,k=5,c=0x2b2c2f,pl=0xb5afa2,kr=2,bez}={}){m.set(M.STONE,pl);if(!bez){m.box(x0,y-.15,0,x1,y,w,'xXyYZ',2);for(let i=0;i<kr;i++){const x=lerp(x0+.3,x1-.3,kr>1?i/(kr-1):.5);tyaga(m,x-.11,x+.11,[[.03,y-.7],[.14,y-.55],[w*.8,y-.15]],{c0:1,c1:1,t:9})}}
 m.set(M.GRATE,c,(k+.5)/255);const P=[[x0+.04,.02],[x0+.04,w-.05],[x1-.04,w-.05],[x1-.04,.02]];for(let i=0;i<3;i++)for(const q of[0,1]){const s=P[i+q],t=P[i+1-q];m.quad([s[0],y,s[1]],[t[0]-s[0],0,t[1]-s[1]],[0,h,0],9,[0,0])}
 m.set(M.METAL,c);m.box(x0+.02,y+h-.02,w-.075,x1-.02,y+h+.02,w-.025,'yYZz',9);for(const x of[x0+.04,x1-.04])m.box(x-.02,y+h-.02,0,x+.02,y+h+.02,w-.05,'xXyY',9)}
// маркиза: скат, опущенный край и боковины; видна и снизу
export function markiza(m,x0,x1,yb,yt,w,c,f=.2){m.set(M.SMOOTH,c);const L=x1-x0;for(const e of[0,1]){const x=e?x1:x0,l=e?-L:L;m.quad([x,yb,w],[l,0,0],[0,yt-yb,.02-w],1.6);m.quad([x,yb-f,w],[l,0,0],[0,f,0],1.6);for(const q of[x0,x1]){const s=m.n,g=e?1:-1;m.v(q,yb,w,g,0,0,w,0);m.v(q,yb,.02,g,0,0,0,0);m.v(q,yt,.02,g,0,0,0,yt-yb);e?m.tri(s,s+1,s+2):m.tri(s,s+2,s+1)}}}
// колонна с базой и ионической капителью
export function kolonna(m,x,y0,y1,r,z,seg=12){m.push().T(x,0,z);m.lathe([[r*1.36,y0+r*.36],[r*1.2,y0+r*.5],[r*1.24,y0+r*.74],[r*1.02,y0+r*.95],[r,y0+r*1.1],[r*.99,lerp(y0,y1,.4)],[r*.86,y1-r*1.15],[r*.94,y1-r*1.02],[r*.94,y1-r*.8]],seg);m.box(-r*1.4,y0,-r*1.4,r*1.4,y0+r*.36,r*1.4,'xXYZz',9);m.box(-r*1.25,y1-r*.3,-r*1.05,r*1.25,y1,r*1.05,'xXyYZz',9);m.box(-r*1.1,y1-r*.85,-r*.9,r*1.1,y1-r*.3,r*.9,'xXyZz',9);for(const e of[-1,1])zav(m,e*r*1.02,y1-r*.66,r*.92,r*.44,e>0?.6:.4,e*-1.8,1,r*.09);m.pop()}
