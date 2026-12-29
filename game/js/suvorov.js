// ─── Въезд на Троицкий мост с юга: Суворовская площадь ───
// План — с карты и снимка сверху (x вдоль моста на север от его середины, z на восток), этажи, оси окон, цвета
// и памятник — с уличных панорам 2017–2022. Слева от въезда (запад) служебный корпус Мраморного дворца, справа дом Салтыкова.
import {M,rng,hex,mixc,lerp} from './mesh.js';
import {wall,archTop} from './city.js';
import {LBOX,LCIRC} from './liteyny.js';import {asfalt,moshenie,razmetka,relsy,provod,parapety,obelisk,stolby,pole_z,OBE,SIR,STOLBY,STOJ,UGL,stZ} from './plosh.js';export {polS} from './plosh.js';
import {polygonize} from './bust.js';
const {PI,sin,cos,abs,max,min,round,sqrt,hypot:hyp,atan2}=Math;
const bx=(m,x0,x1,y0,y1,z0,z1,f='xXyYZ',t=9)=>m.box(x0,y0,z0,x1,y1,z1,f,t);
const at=(m,x,z,nx,nz,fn)=>{m.push().T(x,0,z).RY(atan2(nx,nz));fn();m.pop()};// лист фасада: x слева направо, z наружу
const C=(c,k)=>hex(c).map(v=>min(1,v*k));
const reveal=(m,o,z,d,arch)=>{const h=o.y1-o.y0;m.quad([o.x0,o.y0,z],[0,0,-d],[0,h,0],9);m.quad([o.x1,o.y0,z-d],[0,0,d],[0,h,0],9);if(arch!==1)m.quad([o.x0,o.y1,z],[0,0,-d],[o.x1-o.x0,0,0],9)};
// ── окно в проёме: откос, комната, рама; v — стойки, g — перекладины в долях ──
function okno(m,R,x,y0,y1,w,o){const D=o.D??.24,h=w/2,q={x0:x-h,x1:x+h,y0,y1};if(!o.lo){m.set(M.SMOOTH,o.rev);reveal(m,q,0,D,o.arch?1:9);if(o.arch)archTop(m,q,0,h,D,[o.mt??M.SMOOTH,o.wall])}
 const zz=o.lo?.02:-D;m.set(M.WIN,[R(),R(),R()],R()<(o.lit??.22)?.42+R()*.3:R()*.24);m.quad([x-h,y0,zz],[w,0,0],[0,y1-y0,0],9,[-h,0]);
 m.set(M.GLOSS,o.fr);const z=zz+.05,f=.075,b=(a,c,d,e)=>m.quad([a,d,z],[c-a,0,0],[0,e-d,0],9);if(!o.lo&&!o.nf){b(x-h,x-h+f,y0,y1);b(x+h-f,x+h,y0,y1);b(x-h+f,x+h-f,y0,y0+f);if(!o.arch)b(x-h+f,x+h-f,y1-f,y1)}
 for(const v of o.v??[.5])b(x-h+w*v-.03,x-h+w*v+.03,y0+f,o.arch?y1-h*.12:y1-f);for(const g of o.g??[.66])b(x-h+f,x+h-f,y0+(y1-y0)*g-.03,y0+(y1-y0)*g+.03)}
// белое кольцо над аркой: лицо и наружная кромка
function arh(m,x,yc,r,R1,z,n=10,kr=1){const s=m.n;for(let i=0;i<=n;i++){const a=PI*i/n,c=cos(a),d=sin(a);m.v(x+c*r,yc+d*r,z,0,0,1,x+c*r,yc+d*r);m.v(x+c*R1,yc+d*R1,z,0,0,1,x+c*R1,yc+d*R1);m.v(x+c*R1,yc+d*R1,z,c,d,0,z,a);m.v(x+c*R1,yc+d*R1,0,c,d,0,0,a)}for(let i=0;i<n;i++){const a=s+i*4,b=a+4;m.tri(a,a+1,b+1);m.tri(a,b+1,b);if(kr){m.tri(a+2,a+3,b+3);m.tri(a+2,b+3,b+2)}}}
// наличник: стойки и верх
const nal=(m,x,y0,y1,w,b,d)=>{const h=w/2;bx(m,x-h-b,x-h,y0,y1+b,0,d,'xZ');bx(m,x+h,x+h+b,y0,y1+b,0,d,'XZ');bx(m,x-h,x+h,y1,y1+b,0,d,'YZ')};
// треугольный сандрик
function ugol(m,x,y,w,h,d){const a=x-w/2,T=.13;bx(m,a,a+w,y,y+T,0,d,'xXyYZ');const s=m.n;for(const[p,q]of[[a,y+T],[a+w,y+T],[x,y+T+h]])m.v(p,q,.05,0,0,1,p,q);m.tri(s,s+1,s+2);for(const e of[-1,1]){const p=[x+e*w/2,y+T],n=[e*h,w/2],l=hyp(...n);const A=e<0?[p[0],p[1]]:[x,y+T+h],B=e<0?[x,y+T+h]:[p[0],p[1]],dx=B[0]-A[0],dy=B[1]-A[1];m.quad([A[0],A[1],d],[dx,dy,0],[0,T,0],9);m.quad([A[0],A[1]+T,d],[dx,dy,0],[0,0,-d],9);m.quad([A[0],A[1],0],[dx,dy,0],[0,0,d],9)}}
// плоская коринфская капитель: чаша, два ряда листьев, завитки, плита
function kap(m,x,y0,y1,w,d,c){const H=y1-y0,cd=C(c,.55),cl=C(c,1.08),h=w/2,f=(a,b,e)=>{const s=m.n;for(const[p,k]of[[a,cd],[b,c0],[e,cl]]){m.c=k;m.v(p[0]-p[3],p[1],p[2],0,.12,1,p[0]-p[3],p[1]);m.v(p[0]+p[3],p[1],p[2],0,.12,1,p[0]+p[3],p[1])}for(const j of[0,2]){m.tri(s+j,s+j+1,s+j+3);m.tri(s+j,s+j+3,s+j+2)}},c0=C(c,.86);
 m.set(M.STONE,cd);{const a=y0,b=y0+H*.8,s=m.n;for(const[X,Y,Z]of[[-h,a,d],[h,a,d],[h*1.25,b,d+.1],[-h*1.25,b,d+.1]])m.v(x+X,Y,Z,0,-.2,1,X,Y);m.tri(s,s+1,s+2);m.tri(s,s+2,s+3)}
 for(let i=0;i<3;i++){const X=x+(i-1)*w*.36;f([X,y0+.02,d+.03,w*.17],[X,y0+H*.24,d+.07,w*.18],[X,y0+H*.36,d+.18,w*.11])}
 for(let i=0;i<2;i++){const X=x+(i-.5)*w*.44;f([X,y0+H*.3,d+.05,w*.15],[X,y0+H*.54,d+.12,w*.18],[X,y0+H*.66,d+.24,w*.11])}
 m.set(M.STONE,c0);for(const e of[-1,1])bx(m,x+e*h*1.22-.1,x+e*h*1.22+.1,y0+H*.62,y0+H*.86,d*.3,d+.24,e<0?'xyZ':'XyZ');m.set(M.STONE,cl);bx(m,x-h*1.42,x+h*1.42,y0+H*.86,y1,0,d+.26,'xXyZ')}
// труба водостока
const trub=(m,x,H,c,z=.14)=>{m.set(M.METAL,c);m.tube([[x,H-.1,z+.42],[x,H-.7,z+.36],[x,H-1.5,z],[x,.7,z],[x,.32,z+.2]],.08,4);bx(m,x-.17,x+.17,H-.35,H-.02,z+.26,z+.6,'xXyZ')};
// ограда на краю крыши
const ogr=(m,W,y,z)=>{m.set(M.WIRE,0x6f7a76,.5);z-=.015;for(const h of[.47,.9])m.tube([[0,y+h,z],[W,y+h,z]],.025,3);const n=round(W/3.6);for(let i=0;i<=n;i++)m.tube([[W*i/n,y-.1,z],[W*i/n,y+.9,z]],.025,3)};
const dym=(m,x,z,y0,y1,w,d,c)=>{m.set(M.SMOOTH,c);bx(m,x-w/2,x+w/2,y0,y1,z-d/2,z+d/2,'xXzZ');m.set(M.SMOOTH,0x5c625e);bx(m,x-w/2-.08,x+w/2+.08,y1,y1+.16,z-d/2-.08,z+d/2+.08,'xXzZYy')};
// ══ служебный корпус Мраморного дворца ══
const W1=0xafc4a8,W0=0xa6bd9f,WT=0xe9e7de,WD=C(0xa6bd9f,.58),WF=0x6d7850,KP=0xb2aa9c;
// руст первого этажа: швы между арками и веер над каждой
function rust(m,W,X,r1){m.set(M.SMOOTH,WD);const yc=3.22,e=.055,z=.02,E=[0,...X.flatMap(x=>[x-r1,x+r1]),W];for(let y=1.42;y<3.5;y+=.45)for(let i=0;i<E.length;i+=2)if(E[i+1]-E[i]>.2)m.quad([E[i],y,z],[E[i+1]-E[i],0,0],[0,e,0],W);
 X.forEach((x,i)=>{const L=i?(X[i-1]+x)/2:0,Q=i<X.length-1?(X[i+1]+x)/2:W;[20,36,52,68,81].forEach((g,k)=>{const a=g*PI/180,y=3.68+.44*k,X0=r1*cos(a),Y0=yc+r1*sin(a),b=X0+max(0,y-Y0)/Math.tan(a);for(const s of[-1,1]){const p=x+s*b,q=s>0?Q:L;if((q-p)*s>.05)m.quad([min(p,q),y,z],[abs(q-p),0,0],[0,e,0],W);if(y-Y0>.08){const dx=s*(b-X0),dy=y-Y0,l=hyp(dx,dy),A=s>0?[x+X0,Y0]:[p,y],D=s>0?[dx,dy]:[-dx,-dy];m.quad([A[0],A[1],z],[D[0],D[1],0],[-D[1]/l*e,D[0]/l*e,0],9)}}})})}
function west1(m,R,W,X,P,o={}){const n=X.length,lo=o.lo,st={rev:C(W1,1.05),wall:W0,fr:WF,lo},ar=1.62,tr=.34,blind=o.nish??[],ops=[],ops2=[],ops3=[],ops4=[];
 X.forEach((x,i)=>{const b=blind.includes(i);ops.push({x0:x-ar/2,x1:x+ar/2,y0:1.12,y1:3.22+ar/2,b:b&&!i,d:i===o.door});if(b)ops2.push({x0:x-.56,x1:x+.56,y0:7.05,y1:9.35,b});else{ops2.push({x0:x-.56,x1:x+.56,y0:7.02,y1:9.02});ops3.push({x0:x-.5,x1:x+.5,y0:12.02,y1:13.5});ops4.push({x0:x-.72,x1:x+.72,y0:16.95,y1:18.3})}});
 m.set(M.SMOOTH,W0);wall(m,0,W,0,5.85,lo?[]:ops,0,4);m.set(M.SMOOTH,W1);wall(m,0,W,6.3,15.5,lo?[]:[...ops2,...ops3],0,4);wall(m,0,W,16.2,19.2,lo?[]:ops4,0,5);
 m.set(M.SMOOTH,C(W0,.93));bx(m,0,W,0,1.0,0,.07,'YZ',9);
 if(!lo)rust(m,W,X,ar/2+tr);
 ops.forEach((q,i)=>{const x=(q.x0+q.x1)/2,yc=q.y1-ar/2;if(q.b&&!lo){m.set(M.SMOOTH,C(W0,.96));reveal(m,q,0,.14,1);archTop(m,q,0,ar/2,.14,[M.SMOOTH,W0]);m.set(M.SMOOTH,C(W0,1.02));m.quad([q.x0,q.y0,-.14],[ar,0,0],[0,q.y1-q.y0,0],9)}else okno(m,R,x,q.y0,q.y1,ar,{...st,mt:M.SMOOTH,arch:1,v:[.34,.66],g:[.38,.64],lit:.34});
  m.set(M.SMOOTH,WT);if(!lo)arh(m,x,yc,ar/2,ar/2+tr,.09,10,o.door?0:1);for(const s of[-1,1])bx(m,min(x+s*ar/2,x+s*(ar/2+tr)),max(x+s*ar/2,x+s*(ar/2+tr)),1.0,yc,0,.09,'xXZ');bx(m,q.x0-.05,q.x1+.05,1.02,1.12,0,.16,'YZ')});
 m.set(M.SMOOTH,WT);bx(m,0,W,5.72,5.95,0,.12,'yZ',9);bx(m,0,W,5.95,6.3,0,.24,'yYZ',9);bx(m,0,W,6.78,6.98,0,.12,'yYZ',9);bx(m,0,W,11.55,11.86,0,.10,'yYZ',9);
 for(const q of ops2){const x=(q.x0+q.x1)/2;if(q.b&&!lo){// ниша со статуей
   m.set(M.SMOOTH,C(W1,.95));reveal(m,q,0,.5,1);archTop(m,q,0,.56,.5,[M.SMOOTH,W1]);m.set(M.SMOOTH,C(W1,.8));m.quad([q.x0,q.y0,-.5],[1.12,0,0],[0,2.3,0],9);m.set(M.STONE,0xd9d6cc);m.push().T(x,7.05,-.2).lathe([[.26,0],[.26,.16],[.2,.18],[.24,.5],[.19,.95],[.25,1.32],[.2,1.5],[.07,1.56],[.075,1.62],[.12,1.72],[.1,1.84],[0,1.9]],8);m.pop();continue}
  okno(m,R,x,q.y0,q.y1,1.12,{...st,v:[.5],g:[.5]});m.set(M.SMOOTH,WT);nal(m,x,6.98,9.02,1.12,.36,.09);if(!lo){for(const s of[-1,1])bx(m,x+s*.80-.11,x+s*.80+.11,9.3,9.72,.09,.24,'xXZ');ugol(m,x,9.72,2.26,.5,.36)}else bx(m,x-1.1,x+1.1,9.72,10,0,.3,'yYZ')}
 for(const q of ops3){const x=(q.x0+q.x1)/2;okno(m,R,x,q.y0,q.y1,1,{...st,fr:0x8b9072,g:[.5],lit:.16});m.set(M.SMOOTH,WT);nal(m,x,11.86,13.5,1,.25,.07)}
 for(const q of ops4)okno(m,R,(q.x0+q.x1)/2,q.y0,q.y1,1.44,{...st,fr:0x59604a,v:[.33,.66],g:[.5],D:.18,nf:1,lit:.14});
 for(const x of P){m.set(M.SMOOTH,W0);bx(m,x-.44,x+.44,6.3,6.95,0,.22,'xXYZ');m.set(M.SMOOTH,WT);bx(m,x-.43,x+.43,6.95,7.24,0,.24,'xXYZ');bx(m,x-.35,x+.35,7.24,13.45,0,.16,'xXZ',6.4);if(lo){m.set(M.STONE,KP);bx(m,x-.45,x+.45,13.45,14.6,0,.3,'xXyZ')}else kap(m,x,13.45,14.6,.7,.16,KP);m.set(M.SMOOTH,WT);bx(m,x-.27,x+.27,16.35,19.0,0,.1,'xXZ')}
 for(const i of blind){m.set(M.SMOOTH,WT);const x=X[i];for(const[a,b,c,d]of[[-1.1,1.1,16.9,17],[-1.1,1.1,18.3,18.4],[-1.1,-1,17,18.3],[1,1.1,17,18.3]])bx(m,x+a,x+b,c,d,0,.05,'Z')}
 // антаблемент, аттиковый карниз
 m.set(M.SMOOTH,WT);bx(m,-.12,W+.12,14.6,14.98,0,.2,'xXyYZ',9);bx(m,-.2,W+.2,15.44,15.72,0,.3,'xXyZ',9);bx(m,-.5,W+.5,15.72,15.95,0,.55,'xXyZ',9);bx(m,-.7,W+.7,15.95,16.25,0,.74,'xXyYZ',9);bx(m,-.1,W+.1,16.25,16.45,0,.14,'xXYZ',9);
 bx(m,-.15,W+.15,18.98,19.2,0,.18,'xXyZ',9);bx(m,-.35,W+.35,19.2,19.62,0,.42,'xXyYZ',9);if(!lo){m.set(M.SMOOTH,C(WT,.9));for(let x=.2;x<W-.2;x+=.96)bx(m,x,x+.48,15.5,15.72,.3,.46,'yZ')}
 if(!lo)for(const x of o.tr??[])trub(m,x,19.3,0xa5bfa0)}
// фасад, которого с площади не видно: стена, окна плоско, пояса и карниз; F — ряды окон [низ,верх,ширина]
function gladko(m,R,W,H,n,F,c,t,kc,yk){m.set(M.SMOOTH,c);m.quad([0,0,0],[W,0,0],[0,H,0],12);okna(m,R,0,W/n,n,...F[0].slice(0,3),0,t);for(const f of F.slice(1))okna(m,R,0,W/n,n,...f,0,t);m.set(M.SMOOTH,t);for(const y of yk)bx(m,0,W,y,y+.4,0,.18,'yYZ',30);m.set(M.SMOOTH,kc);bx(m,-.6,W+.6,H-.7,H,0,.8,'xXyYZ',30)}
// дом ставится углом к мосту и поворачивается вдоль своей стены; столкновения — ступеньками
const naugl=(m,s,x1,z)=>{const[a,b]=UGL[s];return m.T(a[0],0,a[1]).RY(-atan2(a[1]-b[1],a[0]-b[0])).T(-x1,0,-z)},dlina=s=>hyp(UGL[s][0][0]-UGL[s][1][0],UGL[s][0][1]-UGL[s][1][1]);
const steny=(BX,s,zz)=>{const[a,b]=UGL[s],k=abs(a[1]-b[1])/(a[0]-b[0]),n=10,B=(x0,x1,u,v)=>LBOX.push(s<0?[BX+x0,-v,BX+x1,-u]:[BX+x0,u,BX+x1,v]);for(let i=0;i<n;i++){const x1=lerp(a[0],b[0],i/n),x0=lerp(a[0],b[0],(i+1)/n);B(x0,x1,(stZ(s,x0)+stZ(s,x1))/2-.12,40)}for(let i=0;i<6;i++){const u=lerp(39,zz,i/6),v=lerp(39,zz,(i+1)/6),d=((u+v)/2-38)*k;B(b[0]-d-.1,a[0]-d+.12,u,v)}};
function west(m,R,BX){const x1=-324.9,x0=x1-dlina(-1),z1=-36.5,z0=-114,W=x1-x0,L=z1-z0,b=(W-1.2)/11,X=Array.from({length:11},(_,i)=>.6+b*(i+.5)),P=[];for(let i=0;i<=11;i++){const c=i===0?1.05:i===11?W-1.05:.6+b*i;P.push(c-.57,c+.57)}
 at(m,x0,z1,0,1,()=>{west1(m,R,W,X,P,{nish:[0,10],tr:[.6+b*.86,.6+b*4.14,.6+b*7.14,.6+b*10.14]});ogr(m,W,19.62,.25)});
 // набережная и Миллионная: по девятнадцать окон, пилястры по одной, парами — у углов
 const k=L/72.6,s=3.52,Xn=[],Pn=[.55,1.7,5.22,8.74,12.26,13.41];for(let i=0;i<3;i++)Xn.push(3.46+s*i);for(let i=0;i<13;i++){Xn.push(15.17+s*i);if(i<12)Pn.push(16.93+s*i)}Pn.push(59.17,60.32,63.84,67.36,70.88,72.03);for(let i=0;i<3;i++)Xn.push(62.08+s*i);const xs=Xn.map(v=>v*k),ps=Pn.map(v=>v*k);
 at(m,x1,z1,1,0,()=>{west1(m,R,L,xs,ps,{door:9,tr:[13.6*k+.6,28.6*k,43.4*k,59*k-.6]});ogr(m,L,19.62,.25);for(const i of[1,17])balk(m,xs[i],2.35,6.82,1.15,0x26292a);
  // подъезд посередине: белый портал с дугой, двустворчатая дверь
  const x=xs[9];m.set(M.SMOOTH,WT);for(const e of[-1,1])bx(m,x+e*1.42-.24,x+e*1.42+.24,.1,4.75,0,.2,'xXZ');bx(m,x-1.8,x+1.8,4.75,5.1,0,.32,'xXyYZ');m.set(M.WOOD,0xb9beb4);bx(m,x-.8,x+.8,.15,2.75,-.2,-.1,'Z');m.set(M.GLOSS,0x2a3230);for(const e of[-1,1])m.quad([x+e*.4-.24,.95,-.085],[.48,0,0],[0,1.5,0],9);m.set(M.STONE,0x9a9790);bx(m,x-1.2,x+1.2,0,.28,0,.7)});
 at(m,x0,z0,-1,0,()=>{gladko(m,R,L,19.6,19,[[1.1,4,1.6],[7,9,1.1],[12,13.5,1],[17,18.3,1.4]],W1,WT,WT,[5.8,15.6]);for(const x of ps)bx(m,x-.35,x+.35,6.3,14.6,0,.16,'xXZ',30)});
 m.set(M.SMOOTH,W1);m.quad([x1,0,z0],[-W,0,0],[0,19.6,0],12);
 // крыша и трубы
 m.set(M.TIN,[.50,.55,.53],.2);krysha(m,x0-.3,x1+.3,z0-.3,z1+.4,19.6,22,9);for(const[x,z,h,w]of[[-330.5,-41,23.8,1.5],[-332.6,-41,23.8,1.3],[-338.6,-40.5,23.2,1.0],[-377,-40.5,23.4,1.1],[-389,-41,23.6,1.7],[-392,-40.5,23.8,1.2],[-331,-60,23.6,1.4],[-331,-78,23.6,1.2],[-331,-99,23.6,1.4]])dym(m,x,z,20,h,w,1,0xaebfa6);
 steny(BX,-1,114)}
// вальмовая крыша над прямоугольником: r — глубина ската
function krysha(m,x0,x1,z0,z1,y0,y1,r){const k=hyp(r,y1-y0),q=(a,b,c,d,n)=>{const s=m.n;for(const p of[a,b,c,d])m.v(...p,...n,p[0],p[2]);m.tri(s,s+1,s+2);m.tri(s,s+2,s+3)},u=r/k,v=(y1-y0)/k;
 q([x0,y0,z1],[x1,y0,z1],[x1-r,y1,z1-r],[x0+r,y1,z1-r],[0,u,v]);q([x1,y0,z0],[x0,y0,z0],[x0+r,y1,z0+r],[x1-r,y1,z0+r],[0,u,-v]);q([x1,y0,z1],[x1,y0,z0],[x1-r,y1,z0+r],[x1-r,y1,z1-r],[v,u,0]);q([x0,y0,z0],[x0,y0,z1],[x0+r,y1,z1-r],[x0+r,y1,z0+r],[-v,u,0]);q([x0+r,y1,z1-r],[x1-r,y1,z1-r],[x1-r,y1,z0+r],[x0+r,y1,z0+r],[0,1,0])}
// балкон: плита на консолях, кованая решётка
function balk(m,x,h,y,d,c){m.set(M.STONE,c);bx(m,x-h,x+h,y-.2,y,0,d);for(const e of[-.9,-.32,.32,.9]){bx(m,x+e*h-.16,x+e*h+.16,y-.62,y-.2,0,d*.62,'xXyZ')}m.set(M.METAL,0x1b1e1f);const p=(a,b,z)=>{for(const g of[.1,.98])bx(m,a,b,y+g,y+g+.045,z-.045,z,'ZYz');const n=round((b-a)/.24);for(let i=0;i<=n;i++)bx(m,a+(b-a)*i/n-.014,a+(b-a)*i/n+.014,y,y+1,z-.03,z,'Z')};p(x-h+.03,x+h-.03,d-.03);for(const e of[-1,1])for(const g of[.1,.98])bx(m,x+e*(h-.05)-.022,x+e*(h-.05)+.022,y+g,y+g+.045,0,d-.05,'xXY')}
// ══ дом Салтыкова ══
const E3=0xb9c6b2,E2=0xbbc5b6,E1=0xb8c0b3,ET=0xd2d8cb,ED=0x3b4741,EJ=C(0xb6c0ae,.66),EF=0x4a3a31;
// квадры первого этажа: ряды, стыки вразбежку, клинья над окнами
function kvadr(m,W,n,b,G){m.set(M.SMOOTH,EJ);const z=.02,e=.05,x=i=>b*(i+.5),op=X=>G.some(g=>abs(X-x(g))<.56);for(const y of[1.14,1.66]){let s=0;for(const g of[...G].sort((a,c)=>a-c)){if(x(g)-.55-s>.1)m.quad([s,y,z],[x(g)-.55-s,0,0],[0,e,0],W);s=x(g)+.55}m.quad([s,y,z],[W-s,0,0],[0,e,0],W)}for(const y of[2.2,2.66,3.1])m.quad([0,y,z],[W,0,0],[0,e,0],W);
 for(let i=0;i<n;i++){const X=x(i),v=(p,a,c,k=0)=>{if(p>.1&&p<W-.1)m.quad([p,a,z],[e,0,0],[k,c-a,0],9)};v(X-.62,2.25,2.66,-.16);v(X+.58,2.25,2.66,.16);v(X+b/2,2.71,3.1);v(X,2.71,3.1);v(X-.68,3.15,3.5);v(X+.68,3.15,3.5);v(X+b/2,1.19,1.66);if(!op(X)){v(X,.66,1.14);v(X,1.71,2.2)}}}
function east1(m,R,W,n,o){const b=W/n,x=i=>b*(i+.5),lo=o.lo,st={rev:C(E2,1.05),wall:E2,fr:EF,lo},A=[...Array(n).keys()],has=(L,i)=>(L??[]).includes(i),G=(o.g??A).filter(i=>i!==o.portal),w2=A.filter(i=>!has(o.b2,i)&&i!==o.portal),w3=A.filter(i=>!has(o.b3,i)),w4=A.filter(i=>!has(o.b4,i)),op=(L,w,y0,y1)=>L.map(i=>({x0:x(i)-w/2,x1:x(i)+w/2,y0,y1}));
 m.set(M.SMOOTH,E1);wall(m,0,W,.55,3.5,lo?[]:op(G,1.06,.78,2.16),0,4);m.set(M.SMOOTH,E2);wall(m,0,W,3.5,7.1,lo?[]:op(w2,1.12,3.84,6.12),0,4);m.set(M.SMOOTH,E3);wall(m,0,W,7.1,13.5,lo?[]:[...op(w3,1.12,8.14,10.5),...op(w4,1.08,12.08,12.52)],0,4);
 m.set(M.STONE,0xa39f94);bx(m,-.05,W+.05,0,.6,0,.14,'xXYZ',9);if(!lo){kvadr(m,W,n,b,G);
  m.set(M.SMOOTH,C(E2,.80));for(let k=0;k<6;k++){const y=4.05+.48*k;let s=0;const L=y<6.3?A.filter(i=>i!==o.portal):[];for(const i of L){m.quad([s,y,.02],[x(i)-.7-s,0,0],[0,.035,0],W);s=x(i)+.7}m.quad([s,y,.02],[W-s,0,0],[0,.035,0],W)}}
 for(const i of G){okno(m,R,x(i),.78,2.16,1.06,{...st,g:[.52]});if(o.resh&&!lo){m.set(M.METAL,0x1e2222);for(let k=0;k<7;k++)bx(m,x(i)-.48+k*.15,x(i)-.45+k*.15,.8,2.14,-.08,-.05,'Z')}}
 for(const i of A){const X=x(i);if(i!==o.portal){m.set(M.SMOOTH,ET);nal(m,X,3.76,6.12,1.12,.13,.06);if(w2.includes(i))okno(m,R,X,3.84,6.12,1.12,{...st,v:[.5],g:[.36,.70],lit:.3});if(o.key&&!lo){m.set(M.SMOOTH,0xe6e8df);const s=m.n;for(const[p,q]of[[-.13,6.2],[.13,6.2],[.2,6.68],[-.2,6.68]])m.v(X+p,q,.08,0,0,1,p,q);m.tri(s,s+1,s+2);m.tri(s,s+2,s+3)}}
  m.set(M.SMOOTH,ET);nal(m,X,8.12,10.5,1.12,.17,.07);if(w3.includes(i))okno(m,R,X,8.14,10.5,1.12,{...st,wall:E3,v:[.5],g:[.36,.70],lit:.3});
  if(!has(o.nos,i)){m.set(M.SMOOTH,ET);if(!lo)for(const e of[-1,1])bx(m,X+e*.76-.1,X+e*.76+.1,10.62,11.36,0,.2,'xXZ');bx(m,X-.98,X+.98,11.36,11.62,0,.34,'xXyZ')}
  if(w4.includes(i))okno(m,R,X,12.08,12.52,1.08,{...st,wall:E3,v:[.5],g:[],D:.16,nf:1,lit:.1});else if(!has(o.nos,i)){m.set(M.SMOOTH,C(E3,.86));for(const[a,c]of[[12.06,12.1],[12.5,12.54]])bx(m,X-.56,X+.56,a,c,0,.03,'Z')}}
 m.set(M.SMOOTH,ET);bx(m,-.06,W+.06,3.5,3.76,0,.12,'xXyYZ',9);bx(m,-.06,W+.06,7.02,7.26,0,.14,'xXyYZ',9);bx(m,-.06,W+.06,7.94,8.12,0,.12,'xXyYZ',9);bx(m,0,W,11.4,11.52,0,.08,'yYZ',9);
 // тёмный карниз с модульонами
 m.set(M.SMOOTH,C(E3,.9));bx(m,-.1,W+.1,13.3,13.55,0,.16,'xXyZ',9);m.set(M.METAL,ED,.5);bx(m,-.2,W+.2,13.55,14.02,0,.2,'xXyZ',9);if(!lo)for(let X=.1;X<W;X+=1.04)bx(m,X,X+.42,13.68,14.02,.2,.86,'xyZ');bx(m,-1.05,W+1.05,14.02,14.28,0,1.05,'xXyZ',9);bx(m,-1.15,W+1.15,14.28,14.62,0,1.16,'xXyYZ',9);
 if(!lo)for(const X of o.tr??[])trub(m,X,13.7,0xb4c4ab,.18)}
// фронтон над карнизом: тимпан, наклонные карнизы, двускатная кровля вглубь
function front(m,x,w,h,y,dep){const s=m.n;m.set(M.SMOOTH,C(E3,.62));for(const[a,b]of[[-w/2,0],[w/2,0],[0,h]])m.v(x+a,y+b,.12,0,0,1,a,b);m.tri(s,s+1,s+2);const l=hyp(w/2,h);for(const e of[-1,1]){const A=e<0?[x-w/2-.9,y-.1]:[x,y+h+.22],B=e<0?[x,y+h+.22]:[x+w/2+.9,y-.1],dx=B[0]-A[0],dy=B[1]-A[1];m.set(M.METAL,ED,.5);m.quad([A[0],A[1],1.1],[dx,dy,0],[0,.42,0],12);m.quad([A[0],A[1],0],[dx,dy,0],[0,0,1.1],12);m.set(M.TIN,[.42,.47,.45],.2);m.quad([A[0],A[1]+.42,1.1],[dx,dy,0],[0,0,-1.1-dep],12);m.set(M.METAL,ED,.5);const n=round(l/.95);for(let i=1;i<n;i++){const t=i/n,X=A[0]+dx*t,Y=A[1]+dy*t;bx(m,X-.16,X+.16,Y-.22,Y+.05,.12,.85,'xXyZ')}}
 m.set(M.SMOOTH,E3);const q=m.n;for(const[a,b]of[[-w/2,0],[w/2,0],[0,h]])m.v(x+a,y+b,-dep,0,0,-1,a,b);m.tri(q,q+2,q+1)}
function east(m,R,BX){const x1=-324,x0=x1-dlina(1),z0=38.4,z1=79,W=x1-x0,L=z1-z0;const I=a=>a.map(i=>i-1);
 // оси с севера: какие окна настоящие, какие глухие — с панорам
 at(m,x1,z0,0,-1,()=>{east1(m,R,W,27,{g:I([4,6,7,8,9,10,12,13,15,17,18,19,20,22,23,26]),b2:I([2,5,13,21,24,26]),b3:I([2,6,13,21,26]),b4:I([13]),key:1,tr:[2.7*2.98,2.7*7.02,2.7*20.05,2.7*23.98]});ogr(m,W,14.75,.9);
  const X=2.704*13.5;m.set(M.WOOD,0x6d3a2b);bx(m,X-.55,X+.55,.35,2.3,-.02,.03,'Z');m.set(M.SMOOTH,ET);nal(m,X,.35,2.3,1.1,.12,.08);
  // аттик над серединой и плечи
  for(const[a,b,h]of[[28.6,42.7,16.75],[25.8,28.6,15.9],[42.7,46,15.9]]){m.set(M.SMOOTH,E3);bx(m,a,b,14.6,h,-3,-.5,'xXZY',6);m.set(M.SMOOTH,ET);bx(m,a-.15,b+.15,h-.12,h+.12,-3.1,-.32,'xXyYZ',7)}
  for(const[a,h]of[[2,16.4],[3.9,16.7],[9.9,17],[11,16.9],[13,16.6],[21,16.8],[45.2,16.9],[53,17],[61.4,17.6],[68.7,16.9]])dym(m,a,-2.6,14.9,h,.95,.8,0xaebda4);m.set(M.METAL,0x4a5050);m.tube([[43.3,15,-2],[43.3,20,-2]],.2,7)});
 at(m,x1,z1,1,0,()=>{const n=13,b=L/n,X=L/2;east1(m,R,L,n,{portal:6,b4:[2,3,4,5,6,7,8,9,10],nos:[6],resh:1,tr:[b*2,b*11]});ogr(m,L,14.75,.9);front(m,X,b*7,3.5,14.6,9);
  // портал: пилястры, маска льва, полукруглое окно, дверь
  m.set(M.SMOOTH,ET);for(const e of[-1,1])bx(m,X+e*1.42-.28,X+e*1.42+.28,.1,3.55,0,.24,'xXZ');bx(m,X-1.95,X+1.95,3.55,3.95,0,.5);arh(m,X,3.95,1.32,1.62,.16);m.set(M.SMOOTH,C(E2,.9));m.fan(Array.from({length:13},(_,i)=>[X+1.32*cos(PI*i/12),3.95+1.32*sin(PI*i/12)]),.03);okno(m,R,X,4.15,5.1,1.1,{lo:1,fr:EF,v:[.33,.66],g:[]});m.set(M.SMOOTH,ET);bx(m,X-.2,X+.2,5.2,6.6,0,.26,'xXyZ');m.set(M.STONE,0xc7c8bd);m.sphere(X,3.72,.56,.2,8,.2);m.set(M.WOOD,0xb58448);bx(m,X-.72,X+.72,.2,2.85,.02,.08,'Z');m.set(M.GLOSS,0x2b2a26);for(const e of[-1,1])m.quad([X+e*.36-.2,.9,.095],[.4,0,0],[0,1.65,0],9);m.set(M.STONE,0x9b978c);bx(m,X-1.1,X+1.1,0,.2,0,.8);
  balk(m,X,b*1.52,8.1,1.25,0x8f9488);
  // полукруг с гербом над балконной дверью
  m.set(M.SMOOTH,0xe4e6dd);m.fan(Array.from({length:13},(_,i)=>[X+1.18*cos(PI*i/12),11.62+1.18*sin(PI*i/12)]),.07);arh(m,X,11.62,1.18,1.42,.2);m.set(M.STONE,0xd6d6cc);for(const[a,c,r]of[[0,12.15,.3],[-.5,11.95,.22],[.5,11.95,.22],[0,12.5,.14]])m.sphere(X+a,c,.09,r,7,r*.9);m.set(M.SMOOTH,ET);for(const e of[-1,1])bx(m,X+e*.9-.16,X+e*.9+.16,8.12,11.2,0,.3,'xXZ');bx(m,X-1.3,X+1.3,11.2,11.62,0,.4)});
 at(m,x0,z0,-1,0,()=>{gladko(m,R,L,14.6,13,[[.8,2.15,1.05],[3.85,6.1,1.1],[8.15,10.5,1.1]],E3,ET,ED,[3.5,7.1]);front(m,L/2,L*.54,3.5,14.6,9)});
 m.set(M.SMOOTH,E3);m.quad([x0,0,z1],[W,0,0],[0,14.6,0],12);m.set(M.TIN,[.52,.57,.56],.2);krysha(m,x0-1,x1+1,z0-1,z1+.2,14.6,17,9);steny(BX,1,79)}
// ══ памятник Суворову ══
const cl=(x,a,b)=>x<a?a:x>b?b:x,smin=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25},vn=a=>{const l=hyp(...a)||1;return a.map(v=>v/l)},vx=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
// лепка из мягких капсул и яиц; nf, fa — складки вдоль капсулы
function Lep(){const p=[],q={cap(a,b,r0,r1=r0,k=.06,nf=0,fa=0,ph=0){const d=b.map((v,i)=>v-a[i]),l2=d[0]*d[0]+d[1]*d[1]+d[2]*d[2]||1e-9,t=vn(d),n=vn(vx(t,abs(t[1])>.8?[1,0,0]:[0,1,0])),e=vx(n,t);p.push([(x,y,z)=>{const px=x-a[0],py=y-a[1],pz=z-a[2],T=cl((px*d[0]+py*d[1]+pz*d[2])/l2,0,1),X=px-d[0]*T,Y=py-d[1]*T,Z=pz-d[2]*T;let D=hyp(X,Y,Z)-(r0+(r1-r0)*T);if(nf&&D<.3){const g=atan2(X*n[0]+Y*n[1]+Z*n[2],X*e[0]+Y*e[1]+Z*e[2]);D-=fa*(abs(sin(nf*.5*g+ph+.9*sin(T*2.6+ph)))-.35)*(.55+.6*T)}return D},k]);return q},
  ell(c,r,k=.05,yw=0){const A=cos(yw),B=sin(yw);p.push([(x,y,z)=>{const u=x-c[0],Y=y-c[1],w=z-c[2],X=u*A+w*B,Z=-u*B+w*A,k0=hyp(X/r[0],Y/r[1],Z/r[2]),k1=hyp(X/r[0]/r[0],Y/r[1]/r[1],Z/r[2]/r[2]);return k1<1e-6?-min(...r):k0*(k0-1)/k1},k]);return q},
  path(P,Q,k=.05){for(let i=0;i<P.length-1;i++)q.cap(P[i],P[i+1],Q[i],Q[i+1],k);return q},f:(x,y,z)=>{let D=9;for(const[g,k]of p)D=smin(D,g(x,y,z),k);return D}};return q}
let ST=null;
// Марс: лицом к мосту (+x), правая рука с мечом вперёд, левой прикрыл щитом жертвенник, плащ по спине до земли
function mars(){const L=Lep(),pe=[.17,1.5,.27],ch=[.07,2.03,.22];
 L.cap(pe,ch,.20,.265,.10).cap([.05,2.22,-.08],[.10,2.22,.50],.12,.12,.12).cap([.05,2.3,.21],[.06,2.5,.2],.085,.08,.05);
 L.ell([.19,2.03,.12],[.13,.13,.14],.05).ell([.22,2.03,.33],[.13,.13,.14],.05);// грудь панциря
 L.cap([.17,1.60,.27],[.16,1.24,.28],.23,.315,.05,13,.030);// юбка из полос
 L.ell([.09,2.62,.2],[.125,.165,.12],.02).cap([.2,2.6,.2],[.215,2.55,.2],.028,.035,.03);// голова и нос
 L.ell([.05,2.72,.2],[.185,.155,.15],.02).cap([.2,2.76,.12],[.2,2.76,.28],.035,.035,.03).path([[.12,2.90,.2],[.02,3.00,.2],[-.13,2.98,.2],[-.24,2.82,.2],[-.27,2.6,.19],[-.22,2.42,.16]],[.055,.085,.10,.095,.08,.05],.03);// шлем и перья
 L.cap([.10,2.2,.53],[.62,2.05,.50],.115,.09,.06).cap([.62,2.05,.50],[1.12,1.99,.30],.09,.058,.04).ell([1.2,1.98,.27],[.085,.075,.075],.03).ell([.10,2.24,.54],[.16,.13,.15],.05);
 L.cap([.03,2.18,-.12],[-.02,1.82,-.38],.115,.09,.06).cap([-.02,1.82,-.38],[.16,1.72,-.46],.08,.06,.05);
 // левая нога опорная впереди, правая отставлена назад
 L.cap([.19,1.42,.17],[.38,.80,.10],.16,.112,.08).cap([.38,.80,.10],[.42,.16,.08],.112,.066,.05).cap([.40,.62,.08],[.41,.42,.08],.108,.09,.06).cap([.43,.09,.08],[.64,.055,.09],.075,.052,.05);
 L.cap([.15,1.42,.38],[.02,.82,.50],.16,.112,.08).cap([.02,.82,.50],[-.36,.20,.52],.112,.066,.05).cap([-.10,.63,.5],[-.2,.46,.5],.105,.09,.06).cap([-.37,.11,.53],[-.20,.055,.67],.075,.052,.05);
 // плащ
 L.cap([-.05,2.20,.44],[-.27,1.02,.46],.17,.22,.10,7,.045).cap([-.09,2.18,.10],[-.28,.86,.16],.18,.25,.12,8,.05,1.3).cap([-.05,2.16,-.12],[-.20,1.0,-.14],.15,.20,.10,7,.045,2.1).cap([-.20,1.05,.02],[-.17,.10,-.02],.20,.21,.10,8,.045,.6);
 L.ell([.02,2.3,.22],[.21,.09,.36],.06);
 // щит: выпуклый овал, смотрит на северо-запад
 L.ell([.24,1.84,-.44],[.10,.54,.40],.02,-.60);return L.f}
// предплечье тоньше шага сетки и рвётся у самой кисти: дотягиваем до неё те же вершины. Число и порядок прежние, запечённый свет подходит
function kist(g){const a=[.62,2.05,.50],d=[.50,-.06,-.20],l=d[0]*d[0]+d[1]*d[1]+d[2]*d[2],V=[];let mx=0;for(let i=0;i<g.n;i++){const p=[g.P[i*3],g.P[i*3+1],g.P[i*3+2]],t=((p[0]-a[0])*d[0]+(p[1]-a[1])*d[1]+(p[2]-a[2])*d[2])/l,r=p.map((v,k)=>v-a[k]-d[k]*t);if(t>0&&p[0]<1.02&&hyp(...r)<.2){V.push([i,t,r]);mx=max(mx,t)}}
 for(const[i,t,r]of V){const u=t*1.04/mx,q=(.09-.032*u)/(.09-.032*t);for(let k=0;k<3;k++)g.P[i*3+k]=a[k]+d[k]*u+r[k]*q}}
const stupen=(m,r,y0,y1,c,q,f)=>{m.set(M.STONE,C(c,.42));bx(m,-r+.012,r-.012,y0,y1-.004,-r+.012,r-.012,'xXzZY',3);const e=[-r,-r*q,r*q,r],l=.0035;for(let i=0;i<3;i++)for(let j=0;j<3;j++){if(i===1&&j===1&&!f)continue;m.set(M.STONE,C(c,.94+.12*((i*2+j*5+(r*10|0))%4)/3));bx(m,e[i]+l,e[i+1]-l,y0,y1,e[j]+l,e[j+1]-l,(i===0?'x':'')+(i===2?'X':'')+(j===0?'z':'')+(j===2?'Z':'')+'Y',1.2)}};// ступень из плит со швами
function suvorov(m,R){const X=-361.9;m.push().T(X,.2,0);
 // плиты вровень с землёй и две ступени светлого гранита
 stupen(m,3.25,-.15,0,0xaa9f97,.38);stupen(m,2.46,0,.29,0xb5a9a0,.36);stupen(m,1.95,.29,.47,0xbaaea5,.34,1);
 // круглый постамент: прямой барабан, золочёный венец во всю ширину, ствол, капитель
 const g=0x9b877d,g2=0x937e76;m.set(M.STONE,g2);m.lathe([[1.10,.47],[1.10,.95],[1.10,1.42]],24);
 m.set(M.GOLD,0xe0a848);m.lathe([[1.09,1.42],[1.125,1.45],[1.13,1.50],[1.08,1.54],[1.0,1.56],[.99,1.60],[.93,1.64],[.88,1.68]],24);m.set(M.STONE,g);m.lathe([[.87,1.68],[.845,2.4],[.83,3.36]],20);m.set(M.GOLD,0xe0a848);m.lathe([[.83,3.36],[.87,3.39],[.83,3.42]],20);
 m.set(M.STONE,g2);m.lathe([[.84,3.42],[.86,3.52],[.95,3.62],[1.05,3.70]],20);m.lathe([[1.05,3.70],[1.09,3.73],[1.09,3.86],[1.05,3.90]],20);m.lathe([[1.05,3.90],[.94,3.98],[.80,4.02]],20);
 const BZ=[.044,.058,.049];m.set(M.METAL,BZ,.70);m.lathe([[.84,3.99],[.84,4.05],[.80,4.08],[.80,4.27],[.77,4.31],[0,4.33]],18);
 // фигура
 ST??=(()=>{const f=mars(),A=[],q=[polygonize(f,[-.75,-.04,-1.0,1.36,2.40,.92],.117,2.3),polygonize(f,[-.5,2.345,-.4,.42,3.2,.8],.062,2.2)];kist(q[0]);const g={n:q[0].n+q[1].n,P:[...q[0].P,...q[1].P],N:[...q[0].N,...q[1].N],I:[...q[0].I,...Array.from(q[1].I,v=>v+q[0].n)]};for(let i=0;i<g.n;i++){const p=[0,1,2].map(k=>g.P[i*3+k]),n=[0,1,2].map(k=>g.N[i*3+k]);let o=0;for(const r of[.06,.15,.34])o+=cl(f(p[0]+n[0]*r,p[1]+n[1]*r,p[2]+n[2]*r)/r,0,1)/3;A.push(o)}g.A=A;return g})();
 m.push().T(0,4.32,0);{const s=m.n,G=ST;for(let i=0;i<G.n;i++){const k=i*3,o=G.A[i],t=cl(o*1.35-.30+.18*max(0,G.N[k+1]),0,1);m.set(M.METAL,BZ.map(v=>v*(.55+.75*t)),.622+.10*t);m.v(G.P[k],G.P[k+1],G.P[k+2],G.N[k],G.N[k+1],G.N[k+2],G.P[k]+G.P[k+2],G.P[k+1])}for(let i=0;i<G.I.length;i+=3)m.tri(s+G.I[i],s+G.I[i+1],s+G.I[i+2]);
  // щит: кант и герб
  m.push().T(.24,1.84,-.44).RY(.60+PI/2);m.set(M.METAL,BZ,.66);for(const e of[1,-1]){const s=m.n;m.v(0,0,.045+e*.02,0,0,e,0,0);for(let i=0;i<16;i++){const a=i/16*2*PI,c=cos(a),d=sin(a);m.v(c*.405,d*.545,.02,c*.4,d*.4,e*.82,c,d)}for(let i=0;i<16;i++){const a=s+1+i,b=s+1+(i+1)%16;e>0?m.tri(s,a,b):m.tri(s,b,a)}}m.set(M.METAL,BZ,.74);m.tube(Array.from({length:16},(_,i)=>[cos(i/16*2*PI)*.405,sin(i/16*2*PI)*.545,.02]),.034,3,true);m.sphere(0,.02,.09,.13,8,.17);for(const e of[-1,1])m.tube([[e*.08,.0,.1],[e*.2,.1,.085],[e*.24,.24,.05]],.035,4);m.pop();
  // меч: гарда-чашка, рукоять, клинок назад к плечу
  const H=[1.2,1.98,.27],T=[.5,3.0,-.5],d=vn(T.map((v,i)=>v-H[i])),u=vn(vx(d,[0,1,0])),n=vx(u,d);m.set(M.METAL,BZ,.74);m.tube([H.map((v,i)=>v-d[i]*.17),H.map((v,i)=>v+d[i]*.1)],.026,4);m.tube([H.map((v,i)=>v+d[i]*.1-u[i]*.15),H.map((v,i)=>v+d[i]*.1+u[i]*.15)],.024,4);m.sphere(H[0]-d[0]*.19,H[1]-d[1]*.19,H[2]-d[2]*.19,.042,5);{const s=m.n,a=.1;for(const[t,w]of[[a,.038],[1.30,.026],[1.45,.002]])for(const[p,q]of[[1,0],[0,1],[-1,0],[0,-1]]){const N=vn([0,1,2].map(i=>u[i]*p+n[i]*q*2));m.v(...[0,1,2].map(i=>H[i]+d[i]*t+u[i]*p*w+n[i]*q*w*.35),...N,p,t)}for(let j=0;j<2;j++)for(let i=0;i<4;i++){const A=s+j*4+i,B=s+j*4+(i+1)%4;m.tri(A,B,B+4);m.tri(A,B+4,A+4)}for(let j=0;j<2;j++)for(let i=0;i<4;i++){const A=s+j*4+i,B=s+j*4+(i+1)%4;m.tri(A,B+4,B);m.tri(A,A+4,B+4)}}
  // жертвенник с коронами и папской тиарой
  m.push().T(.2,0,-.5).RY(.31);m.set(M.METAL,BZ,.66);bx(m,-.37,.37,0,.16,-.37,.37,'xXzZY');bx(m,-.33,.33,.16,.24,-.33,.33,'xXzZY');bx(m,-.26,.26,.24,1.02,-.26,.26,'xXzZ');bx(m,-.32,.32,1.02,1.1,-.32,.32,'xXzZyY');bx(m,-.36,.36,1.1,1.2,-.36,.36,'xXzZyY');m.set(M.METAL,BZ,.72);for(const[a,b,r,h]of[[-.12,-.14,.12,.2],[.14,-.12,.12,.2],[.02,.14,.11,.34]]){m.push().T(a,1.2,b).lathe([[r,0],[r*1.1,h*.4],[r*.7,h*.8],[.02,h]],6);m.pop()}m.pop()}m.pop();
 relief(m,R);m.pop();m.push().T(X,0,0);klumba(m,R);m.pop()}
// золочёный рельеф на северной стороне: два крылатых гения держат щит с именем
function relief(m,R){const L=Lep();for(const s of[-1,1]){L.ell([s*.43,2.83,.05],[.075,.095,.09],.02).cap([s*.45,2.70,.03],[s*.52,2.34,.04],.085,.10,.05).cap([s*.52,2.34,.04],[s*.40,1.86,.03],.11,.16,.05,7,.03,s).cap([s*.40,1.86,.02],[s*.20,1.74,.02],.12,.06,.05,5,.02);
  L.cap([s*.43,2.66,.06],[s*.22,2.86,.07],.045,.035,.03).cap([s*.47,2.58,.07],[s*.33,2.36,.08],.045,.035,.03);[[.99,3.0],[1.0,2.76],[.95,2.53],[.87,2.32],[.76,2.14]].forEach(([u,y],i)=>L.cap([s*(.56-.01*i),2.66-.05*i,.0],[s*u,y,.01],.065,.032,.012));L.cap([s*.22,2.86,.07],[-s*.10,3.07,.04],.03,.045,.02,5,.02)}
 const ar=.843,f=(x,y,z)=>L.f(x,y,z*1.25),g=polygonize(f,[-1.12,1.6,-.02,1.12,3.2,.24],.078,2.2),s=m.n,P=(u,r)=>{const a=u/ar;return[cos(a)*(ar+r),sin(a)*(ar+r),cos(a),sin(a)]};m.set(M.GOLD,0xe6ae4c);for(let i=0;i<g.n;i++){const u=g.P[i*3],y=g.P[i*3+1],r=g.P[i*3+2],[X,Z,c,d]=P(u,r),a=g.N[i*3],b=g.N[i*3+1],e=g.N[i*3+2];m.c=C(0xe6ae4c,.62+.5*cl(r*7,0,1));m.v(X,y,Z,c*e-d*a,b,d*e+c*a,u,y)}for(let i=0;i<g.I.length;i+=3){const t=[g.I[i],g.I[i+1],g.I[i+2]];if(max(...t.map(k=>g.P[k*3+2]))<.012)continue;m.tri(s+t[0],s+t[2],s+t[1])}
 // тёмный овал с надписью
 {const n=16,q=m.n;m.set(M.METAL,[.05,.05,.045],.8);const p=(u,y,r)=>{const[X,Z,c,d]=P(u,r);m.v(X,y,Z,c,0,d,u,y)};p(0,2.33,.10);for(let i=0;i<n;i++)p(cos(i/n*2*PI)*.30,2.33+sin(i/n*2*PI)*.43,.055);for(let i=0;i<n;i++)m.tri(q,q+1+(i+1)%n,q+1+i);m.set(M.GOLD,0xe6ae4c);m.tube(Array.from({length:n},(_,i)=>{const[X,Z]=P(cos(i/n*2*PI)*.31,.055);return[X,2.33+sin(i/n*2*PI)*.44,Z]}),.02,3,true);
  ['КНЯЗЬ','ИТАЛИЙСКИЙ','ГРАФЪ','СУВОРОВЪ','РЫМНИКСКИЙ','1801'].forEach((t,j)=>napis(m,t,2.63-.115*j,[.075,.06,.075,.082,.06,.075][j],P))}}
// буквы из палочек на сетке 2×4
const BU={К:'0004 0222 0224 0220',Н:'0004 2024 0222',Я:'2024 0424 0403 0222 0302 1200',З:'0424 2422 1222 2220 0020',Ь:'0004 0020 2022 0222',И:'0004 0024 2024',Т:'1014 0424',А:'0014 1420 0222',Л:'0014 1420',Й:'0004 0024 2024 0525',С:'0424 0004 0020',Г:'0004 0424',Р:'0004 0424 2422 0222',Ф:'1014 0323 0121 0103 2123',Ъ:'1014 0414 1020 2022 1222',У:'0412 2400',В:'0004 0424 0020 0222 2024',О:'0004 0424 2420 0020',Ы:'0004 0010 1012 0212 2024',М:'0004 0412 1224 2420',1:'1014 0314',8:'0004 0424 2420 0020 0222',0:'0004 0424 2420 0020'};
function napis(m,t,y,h,P){const w=h*.46,st=h*.74,n=t.length;[...t].forEach((c,i)=>{const u0=-(i-(n-1)/2)*st+w/2;for(const q of BU[c].split(' ')){const a=[u0-q[0]*w/2,y-h/2+q[1]*h/4],b=[u0-q[2]*w/2,y-h/2+q[3]*h/4],dx=b[0]-a[0],dy=b[1]-a[1],l=hyp(dx,dy),k=h*.085,nx=-dy/l*k,ny=dx/l*k,s=m.n;for(const[u,v]of[[a[0]+nx,a[1]+ny],[a[0]-nx,a[1]-ny],[b[0]-nx,b[1]-ny],[b[0]+nx,b[1]+ny]]){const e=1-hyp(u/.30,(v-2.33)/.43),[X,Z,cc,d]=P(u,.064+.045*cl(e,0,1));m.v(X,v,Z,cc,0,d,u,v)}m.tri(s,s+2,s+1);m.tri(s,s+3,s+2)}})}
// клумба: сплошной ковёр малиновой петунии от ступеней до цепи
function klumba(m,R){const X0=-4.8,X1=4.72,Z0=-4.95,Z1=4.95,xa=-3.22,xb=3.22,za=-3.22,zb=3.22,n=22,b=m.n,vn_=(x,z)=>x>xa&&x<xb&&z>za&&z<zb,kr=(x,z)=>min(x-X0,X1-x,z-Z0,Z1-z),H=(x,z)=>.165+.075*min(1,max(0,kr(x,z))/.5)+.02*sin(x*3.1+z*1.7)*cos(z*2.9);
 m.set(M.CONCRETE,0x5f564c);for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const x=lerp(X0,X1,i/n),z=lerp(Z0,Z1,j/n),q=.8+R()*.3;m.c=(kr(x,z)<.3?[.36,.33,.29]:[.17,.10,.13]).map(v=>v*q);m.v(x,H(x,z),z,(R()-.5)*.5,1,(R()-.5)*.5,x,z)}for(let j=0;j<n;j++)for(let i=0;i<n;i++){if(vn_(lerp(X0,X1,(i+.5)/n),lerp(Z0,Z1,(j+.5)/n)))continue;const a=b+j*(n+1)+i,c=a+n+1;m.tri(a,c,c+1);m.tri(a,c+1,a+1)}
 // анютины глазки сплошным ковром: волнистая подушка, поверх неё пучки с рваным краем, по краю проглядывает зелень.
 // головки рисует шейдер (shaders.js, cvet): uv в метрах, v больше шести — знак цветника, a больше половины — карточка
 const F=[[1,.98,1],[.97,.9,.95],[1,.96,1],[1,1,1],[.9,.84,.88],[.95,.93,.97]],u0=X0+.2,u1=X1-.2,w0=Z0+.2,w1=Z1-.2,NX=30,NZ=32,K=new Map,hp=(x,z)=>H(x,z)+.13*sqrt(min(1,max(0,min(kr(x,z)-.2,max(abs(x)-3.2,abs(z)-3.2)+.05))/.3))+.016*sin(x*5.7+z*4.1)*sin(z*6.3-x*3.3),kv=(i,j)=>{const h=i*64+j;let r=K.get(h);if(r===undefined){const x=lerp(u0,u1,i/NX),z=lerp(w0,w1,j/NZ),e=.1,q=.86+R()*.14;m.set(M.LEAF,F[R()*F.length|0].map(v=>min(1,v*q)),R()*.4);r=m.v(x,hp(x,z)+(R()-.5)*.03,z,(hp(x-e,z)-hp(x+e,z))/(2*e)+(R()-.5)*.35,1,(hp(x,z-e)-hp(x,z+e))/(2*e)+(R()-.5)*.35,x-X0,8+z-Z0);K.set(h,r)}return r};
 for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){if(vn_(lerp(u0,u1,(i+.5)/NX),lerp(w0,w1,(j+.5)/NZ)))continue;const a=kv(i,j),c=kv(i,j+1),d=kv(i+1,j+1),e=kv(i+1,j);m.tri(a,c,d);m.tri(a,d,e)}
 // пучок: карточка из верхушки куста, лепестки по два сантиметра; a — куда смотрит, t — наклон
 const pu=(x,y,z,a,w,h,t,c0)=>{const c=cos(a),d=sin(a),k=R()*3|0,q=.84+R()*.16,s=m.n,U=(k*6+(R()*6|0))*16,f=R()<.5?1:-1,g=.046;w=4*g;h=2.45*g;m.set(M.LEAF,c0.map(v=>min(1,v*q)),.6+R()*.4);for(const v of[0,1])for(const u of[-1,1])m.v(x+c*u*w-d*t*v,y+v*h,z+d*u*w+c*t*v,-d*.45+(R()-.5)*.3,.9,c*.45+(R()-.5)*.3,(U+(u*f+1)*4)*g,8+v*h);m.tri(s,s+1,s+3);m.tri(s,s+3,s+2);m.tri(s,s+3,s+1);m.tri(s,s+2,s+3)},LI=[.9,1,.9];
 for(let i=0,N=0;i<4000&&N<520;i++){const x=lerp(u0,u1,R()),z=lerp(w0,w1,R());if(vn_(x,z))continue;N++;pu(x,hp(x,z)-.045,z,R()*2*PI,.13+R()*.05,.09+R()*.035,.05+R()*.06,F[R()*F.length|0])}
 // кромка: снизу листья, над ними цветы
 for(const[q,g]of[[[u0,w0,u1,w0],-1],[[u1,w0,u1,w1],-1],[[u1,w1,u0,w1],-1],[[u0,w1,u0,w0],-1],[[xa-.02,za,xb,za],1],[[xb+.02,za,xb,zb],1],[[xb,zb,xa,zb],1],[[xa-.02,zb,xa,za],1]]){const l=hyp(q[2]-q[0],q[3]-q[1]),n=round(l/.17),ax=(q[2]-q[0])/l,az=(q[3]-q[1])/l,A=atan2(az,ax)+(g<0?PI:0),ox=az*-g,oz=-ax*-g;for(let i=0;i<n;i++)for(const v of[0,1]){const t=(i+.5+(R()-.5)*.6)/n,e=(v?.09:.02)+R()*.04;pu(lerp(q[0],q[2],t)-ox*e,v?.225:.15,lerp(q[1],q[3],t)-oz*e,A+(R()-.5)*.5,.12+R()*.04,.09+R()*.03,.04+R()*.04,v?F[R()*F.length|0]:LI)}}
 // чугунные шары с пламенем, по четыре на сторону, и тяжёлая цепь
 const P=[],A0=-5.12,A1=5.05,B=5.4,k=3;for(let i=0;i<k;i++)P.push([lerp(A0,A1,i/k),-B]);for(let i=0;i<k;i++)P.push([A1,lerp(-B,B,i/k)]);for(let i=0;i<k;i++)P.push([lerp(A1,A0,i/k),B]);for(let i=0;i<k;i++)P.push([A0,lerp(B,-B,i/k)]);
 P.forEach(([x,z],i)=>{m.set(M.METAL,0x17191a,.5);m.push().T(x,.155,z).lathe([[.225,0],[.225,.085],[.175,.105],[.165,.13],[.12,.15],[.155,.2],[.178,.27],[.17,.335],[.13,.395],[.075,.43],[.082,.45],[.045,.47],[.058,.505],[.05,.54],[.02,.6],[0,.645]],12);m.pop();
  const[q,w]=P[(i+1)%P.length],T=j=>[lerp(x,q,j),.47-.27*(1-(2*j-1)**2),lerp(z,w,j)],dx=q-x,dz=w-z,l=hyp(dx,dz),n=round(l*1.03/.088),ax=dx/l,az=dz/l;m.set(M.METAL,0x1d1f20,.5);
  for(let j=2;j<n-1;j++){const o=T((j+.5)/n),a=T(j/n),c=T((j+1)/n),t=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],L=hyp(...t),u=t.map(v=>v/L),v=j&1?[-az,0,ax]:[-u[1]*ax,hyp(u[0],u[2]),-u[1]*az];m.tube([[-.054,0],[-.03,.031],[.03,.031],[.054,0],[.03,-.031],[-.03,-.031]].map(([e,f])=>o.map((g,h)=>g+u[h]*e+v[h]*f)),.0125,3,true)}});
 // прожекторы по углам, внутри цепи: столбик с перекладиной и две лампы
 for(const[x,z]of[[A0+.42,-4.98],[A0+.42,4.98],[A1-.42,-4.98],[A1-.42,4.98]]){m.push().T(x,.16,z).RY(atan2(-x,-z));m.set(M.METAL,0x1c2022,.5);bx(m,-.045,.045,0,.56,-.045,.045,'xXzZ',1);bx(m,-.33,.33,.55,.6,-.05,.05,'xXyYzZ',1);for(const e of[-1,1]){m.push().T(e*.27,.7,0).RX(-.55);m.set(M.METAL,0x15181a,.5);bx(m,-.095,.095,-.085,.085,-.09,.06,'xXyYz',1);bx(m,-.1,.1,.085,.095,-.05,.14,'xXyYzZ',1);m.set(M.EMIT,0xffe9c4,.5);m.quad([-.085,-.075,.062],[.17,0,0],[0,.15,0],1);m.pop()}m.pop()}}
// ══ земля: острова, поребрики, рельсы, разметка, парапеты — в plosh.js ══
function zemlya(m,R){rast(m);provod(m);stolby(m);fon(m,-376,-34.8,0x3c7a58,60);fon(m,-374.6,34.6,0x3c7a58,60)}
// растяжки от дома к дому и подвесные светильники
function rast(m){for(const[x,y]of[[-328.5,8],[-341,8.4],[-360,6.55],[-381,8.4],[-395.5,8.2]]){const a=.1-stZ(-1,x),b=stZ(1,x)-.1,f=z=>{const t=z<0?z/a:z/b;return y+(11.2-y)*t*t};m.set(M.WIRE,0x15171a,.24);m.tube(Array.from({length:11},(_,i)=>{const z=lerp(a,b,i/10);return[x,f(z),z]}),.012,3);for(const z of[-17,17.5]){const Y=f(z);m.set(M.METAL,0x3a4143,.5);m.push().T(x,Y-.42,z).lathe([[.31,-.02],[.27,.16],[.05,.38]],7);m.set(M.GLOSS,0xe6e6de);m.lathe([[0,-.24],[.3,-.02]],7);m.pop()}}}
// зелёная стена деревьев вдалеке: P — подножие, h — высота, выпуклые кроны с рваным верхом; nx,nz — куда смотрит
function les(m,R,P,h,nx,nz){const L=hyp(P[1][0]-P[0][0],P[1][1]-P[0][1]),n=round(L/4.4),Q=[[-.5,0,.36],[2.4,.30,.55],[3,.66,.9],[.2,1,1.08]],s=m.n,K=[];let s0=0,w=9+R()*5,k=.84+R()*.2;for(let i=0;i<=n;i++){const t=L*i/n;while(t>s0+w){s0+=w;w=9+R()*5;k=.84+R()*.2}const f=(t-s0)/w*2-1;K.push([Math.sqrt(max(0,1-f*f)),f,k])}m.set(M.CONCRETE,0x5d7a3e);
 for(let j=0;j<Q.length;j++)for(let i=0;i<=n;i++){const[d,y,c]=Q[j],[b,f,k]=K[i],t=i/n,D=d*(.35+.65*b)+R()*.8;m.c=C([0x5f7c3f,0x688545,0x567240,0x73894a][R()*4|0],c*(.70+.38*b));m.v(lerp(P[0][0],P[1][0],t)+nx*D,h*y*k*(y>.5?.74+.26*b:1),lerp(P[0][1],P[1][1],t)+nz*D,nx*.8-nz*f*.7,j>2?1:.3,nz*.8+nx*f*.7,i,j)}for(let j=0;j<Q.length-1;j++)for(let i=0;i<n;i++){const A=s+j*(n+1)+i,B=A+n+1;m.tri(A,A+1,B+1);m.tri(A,B+1,B)}}
// высокий зелёный фонарь на две стороны
export function fon(m,x,z,c,sv=0){m.set(M.METAL,c,.5);m.push().T(x,.1,z);bx(m,-.17,.17,0,.95,-.17,.17,'xXzZ');m.tube([[0,.9,0],[0,8.6,0]],t=>.10-.045*t,5);for(const e of[-1,1]){m.set(M.METAL,c,.5);m.tube([[0,8.5,0],[e*.6,9.3,0],[e*1.3,9.3,0]],.035,3);bx(m,e*1.35-.3,e*1.35+.3,9.2,9.34,-.16,.16,'xXzZY');m.set(M.EMIT,[1,.86,.62],.9);bx(m,e*1.35-.26,e*1.35+.26,9.12,9.2,-.13,.13,'xXzZy')}if(sv)m.light(0,8.9,0,0xffcf9a,sv,.3);m.pop()}
// куст: снимки целых кустов крест-накрест, от земли; за ними ещё два поменьше, чтобы сквозь листву не было видно газон. Сирень — с лиловым отливом
function kust(m,R,x,y,z,rx,ry,rz,c,c2){const f0=R()*PI,g=hex(c).map(v=>v*.86),K=[0,1,2,3,6],w=c2;for(let i=0;i<5;i++){const a=f0+i*PI/3+(R()-.5)*.35,b=i>2?.66:1,W=(rx+rz)*b*(.92+R()*.2),H=ry*1.22*b*(.9+R()*.2),dx=cos(a),dz=sin(a),ox=x+(i>2?(R()-.5)*rx*.9:0),oz=z+(i>2?(R()-.5)*rz*.9:0),k=K[R()*(w?3:5)|0],s=m.n,al=R(),fl=R()<.5?1:-1;
  for(const v of[0,1]){const q=(v?1.08:.62)*(i>2?.8:1);m.set(M.LEAF,(w&&v&&i<3?w:g).map(e=>min(1,e*q)),al);for(const u of[-.5,.5])m.v(ox+dx*u*W,y-.04+v*H,oz+dz*u*W,dx*u*1.2-dz*.5,.75+v*.4,dz*u*1.2+dx*.5,k%4+.008+(fl*u+.5)*.984,(k>>2)+.985-v*.965)}m.tri(s,s+1,s+3);m.tri(s,s+3,s+2);m.tri(s,s+3,s+1);m.tri(s,s+2,s+3)}}
// ══ Марсово поле и дома вокруг ══
// кустик изгороди: две карточки крест-накрест
const izg=(m,R,x,z,h)=>{const f=R()*PI;for(let i=0;i<2;i++){const a=f+i*1.5+R()*.3,c=cos(a)*.36,d=sin(a)*.36,k=[3,6,0,6,3][R()*5|0],s=m.n,al=R(),q=.7+R()*.35;for(const v of[0,1]){m.set(M.LEAF,(v?[.62,.56,.40]:[.34,.36,.24]).map(e=>e*q),al);for(const u of[-1,1])m.v(x+c*u,.12+v*h,z+d*u,c*u*1.4-d*.8,.7+v*.4,d*u*1.4+c*.8,k%4+.05+(u+1)/2*.9,(k>>2)+.92-v*.84)}m.tri(s,s+1,s+3);m.tri(s,s+3,s+2);m.tri(s,s+3,s+1);m.tri(s,s+2,s+3)}};
function pole(m,R){const gr=0x808d58;
 pole_z(m);m.set(M.GRASS,gr);for(const e of[-1,1])m.quad([-960,.10,max(e*4,e*150)],[316,0,0],[0,0,-146],60);
 // стриженая изгородь по краю газонов: тёмная зелень с красноватыми листьями
 for(const P of[[[-432.4,-30.6],[-432.2,-18.4],[-434.8,-15.2],[-438.6,-11.7],[-446.8,-11]],[[-431,31.4],[-431.4,19],[-434,15.8],[-439.2,11],[-446,10.2]]]){for(let i=0;i<P.length-1;i++){const[p,q]=[P[i],P[i+1]],l=hyp(q[0]-p[0],q[1]-p[1]);m.push().T(p[0],0,p[1]).RY(-atan2(q[1]-p[1],q[0]-p[0]));m.set(M.GRASS,0x4a5232);bx(m,-.2,l+.2,.12,.58,-.24,.24,'xXzZY',2);m.pop();for(let t=.2;t<l;t+=.52){const x=lerp(p[0],q[0],t/l),z=lerp(p[1],q[1],t/l);izg(m,R,x+(R()-.5)*.14,z+(R()-.5)*.14,.62+R()*.16)}}}
 {m.set(M.GRASS,0x4a5232);bx(m,-439.3,-437,.12,.75,55.5,76,'xXzZY',2);for(let z=55.8;z<76;z+=.62)for(const x of[-438.8,-437.5])izg(m,R,x+(R()-.5)*.2,z,.85+R()*.2)}
 // сирень и деревья — на своих местах по снимку сверху
 const sir=[[.63,.42,.60],[.70,.52,.68],[.86,.83,.88]],K=(x,z,r,h,l=.55)=>kust(m,R,x,.1,z,r*(.92+R()*.16),h??r*.98,r,R()<.5?0x5d7a3f:0x688644,R()<l?sir[R()*3|0]:null);
 for(const[x,z,r]of[[-437.5,-41,3.2],[-441.4,-38,2.9],[-435.6,-45,2.7],[-443,-44,3],[-439,-48.5,2.6],[-434.3,-54,2.6],[-434.6,-60,2.3],[-435,-76,2.8],[-436.5,-81,2.3],[-438,-94,3],[-442,-98,2.6],[-439,-106,2.6],[-446,-115,3.4],[-440,-119,3],[-434.6,41,3],[-438.6,39.2,3.1],[-442,43,2.9],[-434.6,46,2.5],[-439.4,47.6,2.4],[-437,101,3.2],[-441,105,3],[-447.5,96,3.4],[-449,102,3],[-455.5,-36.5,2.4],[-460,-24,2.6],[-468,-26.5,2.8],[-457,24.2,2.6],[-455.5,37,2.4],[-512,-24.5,2.6],[-521,-24.5,2.7],[-511,25,2.7],[-522,25.4,2.7],[-565,-28,3.3],[-562,28,3.3],[-573,40.6,3],[-587,51.4,3.4],[-590,-52,3.4],[-583,-57,3],[-457,-97,2.8],[-470,-98,2.8],[-459,-113,3.4],[-466,-118,3.4]])K(x,z,r);
 for(const[cx,cz]of SIR)for(let i=0;i<13;i++){const a=i/13*2*PI+.12,r=16.6+R()*1.6;K(cx+cos(a)*r,cz+sin(a)*r,3.7,3.5,.7)}
 for(let x=-478;x>-642;x-=9.5){K(x-R()*3,108.5+R()*2,3.8,4.6,.1);K(x-R()*4,-116+R()*5,4,4.8,.1);if(R()<.6)K(x-R()*4,-123+R()*3,4,5,.1)}
 for(const[x,z]of[[-454.3,9.9],[-454.5,-10.6],[-477.3,9.6],[-477.2,-10.4],[-498.7,9.6],[-498.2,-10.4]])fon(m,x,z,0x3c7a58);
 // низкие гранитные стенки у площадки и у вечного огня
 m.set(M.STONE,0xa88f86);for(const e of[-1,1]){bx(m,-629,-594,0,.75,e*51-.4,e*51+.4,'xXzZY',5);bx(m,-621,-618.4,0,1.5,min(e*5,e*25),max(e*5,e*25),'xXzZY',9);bx(m,-640,-621,0,1.5,e*24-1.3,e*24+1.3,'xXzZY',9)}
 kazarmy(m,R);mramor(m,R);betskoy(m,R)}
// ряд простых окон в грани
const okna=(m,R,x0,b,n,y0,y1,w,z,tr,lit=.22)=>{for(let i=0;i<n;i++){const x=x0+b*(i+.5);if(tr){m.set(M.PLASTER,tr);bx(m,x-w/2-.16,x+w/2+.16,y0-.2,y1+.22,z-.02,z+.03,'Z')}m.set(M.WIN,[R(),R(),R()],R()<lit?.4+R()*.3:R()*.2);m.quad([x-w/2,y0,z+.06],[w,0,0],[0,y1-y0,0],9,[-w/2,0]);m.set(M.GLOSS,0xd8d6cb);m.quad([x-.04,y0,z+.09],[.08,0,0],[0,y1-y0,0],9)}};
// казармы Павловского полка: три этажа, средний портик в двенадцать колонн, по краям по шесть
function kazarmy(m,R){const x0=-616,x1=-455,z=-152,W=x1-x0,c=0xd9c48f,w=0xeae6d8;at(m,x0,z,0,1,()=>{m.set(M.PLASTER,c);m.quad([0,0,0],[W,0,0],[0,16.4,0],16);m.quad([W,0,0],[0,0,-60],[0,16.4,0],20);m.quad([0,0,-60],[0,0,60],[0,16.4,0],20);m.set(M.STONE,0xa79f92);bx(m,0,W,0,1,0,.15,'YZ',20);m.set(M.PLASTER,w);bx(m,0,W,5.2,5.6,0,.25,'yYZ',20);bx(m,-.6,W+.6,15.6,16.6,0,.9,'xXyYZ',20);m.set(M.ROOF,0x7d8784);m.quad([-.6,16.6,.9],[W+1.2,0,0],[0,3,-9],20);
  const n=43,b=W/n;okna(m,R,0,b,n,1.9,4.1,1.35,0,null);okna(m,R,0,b,n,7,9.9,1.35,0,w);okna(m,R,0,b,n,11.8,13.7,1.3,0,null);
  for(const[cx,k,sp,H]of[[W/2,12,3.35,1],[W*.11,8,3.1,0],[W*.89,8,3.1,0]]){const hw=(k-1)*sp/2+1.2;m.set(M.PLASTER,c);bx(m,cx-hw,cx+hw,0,5.4,0,2.6,'xXZY',9);m.set(M.GLOSS,0x2a2c2b);for(let i=0;i<k-1;i++)m.quad([cx-(k-1)*sp/2+sp*(i+.5)-.75,1,2.63],[1.5,0,0],[0,3,0],9);m.set(M.PLASTER,w);for(let i=0;i<k;i++){m.push().T(cx-(k-1)*sp/2+sp*i,5.4,1.8).lathe([[.62,0],[.5,8.9],[.74,9.7]],6);m.pop()}bx(m,cx-hw,cx+hw,15.1,16.8,0,2.7,'xXyYZ',20);if(H){m.set(M.PLASTER,c);bx(m,cx-hw+.4,cx+hw-.4,16.8,20.6,-6,2.2,'xXZ',20);m.set(M.PLASTER,w);bx(m,cx-hw,cx+hw,20.6,21.2,-6.4,2.6,'xXyYZ',20)}else{m.set(M.PLASTER,c);const s=m.n;for(const[a,d]of[[-hw,16.8],[hw,16.8],[0,20]])m.v(cx+a,d,2.5,0,0,1,a,d);m.tri(s,s+1,s+2);m.set(M.ROOF,0x7d8784);for(const e of[-1,1]){const A=e<0?[cx-hw-.3,16.8]:[cx,20.1],B=e<0?[cx,20.1]:[cx+hw+.3,16.8];m.quad([A[0],A[1],2.9],[B[0]-A[0],B[1]-A[1],0],[0,0,-9],30);m.set(M.PLASTER,w);m.quad([A[0],A[1]-.35,2.9],[B[0]-A[0],B[1]-A[1],0],[0,.4,0],30);m.set(M.ROOF,0x7d8784)}}}})}
// Мраморный дворец: гранитный низ, серый мрамор, розовые пилястры в два этажа, аттик с вазами
function mramor(m,R){const x0=-408,x1=-327,z0=-239,z1=-151,g=0xa39c96,s=0xbdbcb6,p=0xb99a8e;for(const[a,b,nx,nz,W,n]of[[x1,z1,1,0,z1-z0,19],[x0,z1,0,1,x1-x0,17]])at(m,a,b,nx,nz,()=>{m.set(M.STONE,g);m.quad([0,0,0],[W,0,0],[0,6.2,0],20);m.set(M.STONE,s);m.quad([0,6.2,0],[W,0,0],[0,13,0],20);m.set(M.STONE,0xaeaaa3);bx(m,0,W,6,6.5,0,.35,'yYZ',30);bx(m,-.6,W+.6,18.4,19.4,0,.9,'xXyYZ',30);bx(m,0,W,19.4,21.4,-.5,0,'zZYxX',30);const b=W/n;okna(m,R,0,b,n,1.8,4.6,1.7,0,null);okna(m,R,0,b,n,7.6,11.4,1.8,0,0xcfcdc6);okna(m,R,0,b,n,13.4,15.8,1.7,0,0xcfcdc6);m.set(M.STONE,p);for(let i=0;i<=n;i++)bx(m,max(0,b*i-.5),min(W,b*i+.5),6.6,18.4,0,.35,'xXZ',20)});m.set(M.STONE,s);m.quad([x0,0,z0],[0,0,z1-z0],[0,21,0],30);m.quad([x1,0,z0],[x0-x1,0,0],[0,21,0],30);m.set(M.COPPER,0x6f8a7d,.3);m.set(M.ROOF,0x6d7f78);m.quad([x0,21,z1],[x1-x0,0,0],[0,0,z0-z1],30)}
// дом Бецкого: сиреневато-серый, нижний этаж в рустах, во втором окна с арками
function betskoy(m,R){const c=0xcac6cf,w=0xe6e3e2,x=-322.5,L=54,H=15.6;at(m,x,133,1,0,()=>{m.set(M.PLASTER,c);m.quad([0,0,0],[L,0,0],[0,H,0],12);const n=16,b=L/n;m.set(M.STONE,0x98938c);bx(m,0,L,0,.8,0,.12,'YZ',20);m.set(M.PLASTER,C(c,.72));for(let y=1.3;y<4.6;y+=.55)m.quad([0,y,.02],[L,0,0],[0,.06,0],L);okna(m,R,0,b,n,1.5,3.6,1.3,0,w);m.set(M.PLASTER,w);bx(m,0,L,5.1,5.6,0,.25,'yYZ',20);okna(m,R,0,b,n,6.4,9.3,1.4,0,w,.3);m.set(M.PLASTER,w);for(let i=0;i<n;i++)arh(m,b*(i+.5),9.3,.62,.92,.08,8);okna(m,R,0,b,n,11.7,13.4,1.2,0,w);m.set(M.METAL,0x404748,.5);bx(m,-.3,L+.3,H,H+.8,0,.95,'xXyYZ',20)});
 m.set(M.PLASTER,c);m.quad([x-74,0,133],[74,0,0],[0,H,0],20);m.quad([x-74,0,79],[0,0,54],[0,H,0],20);m.set(M.TIN,[.45,.5,.5],.2);krysha(m,x-75,x+.9,79,134,H+.7,H+3,9);for(const z of[84,98,113,127])dym(m,x-5,z,H+1,H+4,1.3,.9,0xb8b2b6)}
// вдали за полем: Спас на Крови и Михайловский замок со шпилем
function dali(m){const luk=(x,y,z,r,c)=>{m.set(M.COPPER,c);m.push().T(x,y,z).lathe([[r*.62,0],[r,r*.75],[r*.82,r*1.35],[r*.25,r*2.1],[.12,r*2.9]],8);m.pop()};
 m.push().T(-932,0,-301);m.set(M.BRICK,0x9c5a48);bx(m,-21,21,0,20,-14,14,'xXzZ',40);m.set(M.STONE,0xb9b2a6);bx(m,-21.6,21.6,20,21.4,-14.6,14.6,'xXzZY',50);m.set(M.BRICK,0x9c5a48);m.lathe([[8,21],[7.6,40],[6.6,43]],8);m.set(M.TIN,[.62,.66,.60],.2);m.lathe([[6.8,43],[2.2,64],[2.2,68]],8);luk(0,68,0,2.9,0x3f7f8c);for(const[a,b,h,c]of[[13,9,34,0x4c8f6a],[13,-9,34,0xd0a84a],[-13,9,34,0x3f7f8c],[-13,-9,34,0xb9b05a]]){m.set(M.BRICK,0xa9695a);m.push().T(a,0,b).lathe([[3.2,20],[3,h-1],[3.4,h]],8);m.pop();luk(a,h,b,3.7,c)}m.push().T(30,0,0);m.set(M.BRICK,0x9c5a48);m.lathe([[6.5,0],[6.3,44],[7,46]],8);m.pop();luk(30,46,0,6.6,0xdfaa42);m.pop();
 m.push().T(-1130,0,157);m.set(M.PLASTER,0xc9785a);bx(m,-50,50,0,22,-50,50,'xXzZ',60);m.set(M.PLASTER,0xe3d6c0);bx(m,-51,51,22,23.5,-51,51,'xXzZY',110);m.set(M.PLASTER,0xc9785a);bx(m,-8,8,22,30,-56,-40,'xXzZY',30);m.set(M.COPPER,0xdfaa42);m.push().T(0,30,-48).lathe([[5.5,0],[4.6,4],[1.6,7],[1.2,11],[.15,36]],8);m.pop();m.pop()}
export function vezd(m,R0,BX,blob){const R=rng(1801);m.begin('въезд: корпус Мраморного дворца','br');naugl(m.push().T(BX,0,0),-1,-324.9,-36.5);west(m,R,BX);m.pop();m.end();m.begin('въезд: дом Салтыкова','br');naugl(m.push().T(BX,0,0),1,-324,38.4);east(m,R,BX);m.pop();m.end();
 m.begin('Суворов','br');m.push().T(BX,0,0);suvorov(m,R);m.pop();m.end();m.begin('въезд: асфальт','br');m.push().T(BX,0,0);asfalt(m);m.pop();m.end();m.begin('въезд: мощение','br');m.push().T(BX,0,0);moshenie(m);razmetka(m);relsy(m);m.pop();m.end();m.begin('набережная у моста','br');m.push().T(BX,0,0);parapety(m);for(const s of[-1,1])obelisk(m,OBE[0],s*OBE[1]);m.pop();m.end();m.begin('въезд: площадь','br');m.push().T(BX,0,0);zemlya(m,R);
 for(const x of[-300,-312,-326,-339,-352,-372,-388,-402,-416])for(const z of x<-345&&x>-385?[-34,-28,-20,-11,11,20,28,34]:[-34,-26,-15,-5,5,15,26,34])m.probe(x,1.4,z);for(const s of[-1,1])for(const z of[44,54,66])m.probe(-304.5,1.4,s*z);for(const z of[-36,-20,-6,8,22,36])m.probe(-428,1.4,z);m.pop();m.end();
 m.begin('Марсово поле','br');m.push().T(BX,0,0);pole(m,R);dali(m);
 // деревья: Лебяжья канавка с Летним садом, край поля, сад за полем
 les(m,R,[[-340,168],[-722,172]],17,0,-1);les(m,R,[[-1000,190],[-1000,-190]],19,1,0);for(let i=0;i<5;i++)blob(m,R,-342-i*52-R()*20,0,154+R()*7,7.5+R()*2);for(const[x,z]of[[-524,-57.2],[-519,62.8],[-616,29.9],[-613.8,-24.6],[-672,28.4],[-670,-27.8]])blob(m,R,x,0,z,5+R()*2);;m.pop();m.end();
 LBOX.push([BX-367.6,-5.7,BX-356.3,5.7],[BX+OBE[0]-.95,OBE[1]-1.9,BX+OBE[0]+.95,OBE[1]+1.9],[BX+OBE[0]-.95,-OBE[1]-1.9,BX+OBE[0]+.95,-OBE[1]+1.9],[BX-322.1,19.4,BX-320.5,21]);for(const[x,z]of STOLBY)LCIRC.push([BX+x,z,.16]);for(const[k,x,z]of STOJ){const[l,w]=k==='avtobus'?[6.1,1.3]:[2.25,.92];LBOX.push([BX+x-l,z-w,BX+x+l,z+w])}}
