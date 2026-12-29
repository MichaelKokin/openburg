// ─── Дом Зингера, дальний конец стены вдоль канала: ворота во двор между двумя золотыми фонарями, по бокам узкие окна. По панорамам Гугла 2019 года ───
// x вдоль стены слева направо, если стоять у канала, z на воду. Стена та же, что у всего дома (M.FACADE, стиль 5), только с настоящими проёмами
import {M,rng,hex,lerp} from './mesh.js';import {cokol,fonar,maska,klinya,parapet,zav,bukvy} from './zinger_niz.js';import {kont,bok,lic,steklo,rama,ramaT} from './fasady.js';
const PI=Math.PI,cos=Math.cos,sin=Math.sin,GR=0x5a5257,GRP=0x474145,SV=0x8f8a82,BLK=0x0d0e0f,DR=0x3f2a1c,DV=0x35231a;
const FC=()=>[M.FACADE,hex(0x595a5c),(5*16+6+.01)/255];
// стена шейдером фасада с дырами H=[x0,x1,низ,верх]; Y — этажи [высота, номер]; nb — сколько окон рисует сам шейдер
function stenaF(m,x0,x1,y0,y1,Y,H=[],nb=0,u0=0){m.set(...FC());const uq=a=>[...new Set(a.map(v=>+v.toFixed(4)))].sort((p,q)=>p-q),X=uq([x0,x1,...H.flatMap(h=>[h[0],h[1]])]),V=uq([y0,y1,...Y.map(q=>q[0]).filter(v=>v>y0&&v<y1),...H.flatMap(h=>[h[2],h[3]])]);
 for(let j=0;j<V.length-1;j++){const a=V[j],b=V[j+1],n=nomer(Y,(a+b)/2);for(let i=0;i<X.length-1;i++){const p=X[i],q=X[i+1],x=(p+q)/2,y=(a+b)/2;if(H.some(h=>x>h[0]&&x<h[1]&&y>h[2]&&y<h[3]))continue;const u=t=>nb?u0+(x1-t)/(x1-x0)*nb:0,s=m.n;m.v(p,a,0,0,0,1,u(p),n(a));m.v(q,a,0,0,0,1,u(q),n(a));m.v(q,b,0,0,0,1,u(q),n(b));m.v(p,b,0,0,0,1,u(p),n(b));m.tri(s,s+1,s+2);m.tri(s,s+2,s+3)}}}
const nomer=(Y,y)=>{let k=0;while(k<Y.length-2&&y>=Y[k+1][0])k++;const[a,b]=Y[k],[c,d]=Y[k+1];return v=>b+(v-a)/(c-a)*(d-b)};
// уголки той же стены над аркой
function ugolF(m,x,r,yc,ry,Y,n=8){m.set(...FC());const f=nomer(Y,yc);for(const e of[0,1]){const s=m.n,p=(a,b)=>m.v(a,b,0,0,0,1,0,f(b));p(x+(e?r:-r),yc+ry);for(let i=0;i<=n;i++){const a=PI*(e?.5-.5*i/n:1-.5*i/n);p(x+r*cos(a),yc+ry*sin(a))}for(let i=0;i<n;i++)m.tri(s,s+1+i,s+2+i)}}
// окно в глубине стены: откосы, стекло, рама
function dyra(m,x,r,y0,y1,z,c,rc,R,verh){m.set(M.STONE,c);bok(m,kont(x,r,y0,y1),0,z);m.quad([x-r,y0,0],[2*r,0,0],[0,0,z],9);steklo(m,x,r,y0,y1,z,R,!verh);verh?ramaT(m,x,r,y0,y1,rc,z,.7,.07):rama(m,x,r,y0,y1,rc,z,.075,0)}
// l — длина стены, x0 — докуда дошли восемь арок, fwd — угол дома справа
export function torec(m,l,x0,fwd,H){const R=rng(2128),X=v=>fwd?l-x0-v:x0+v,Y=[[-.4,-.1],[4.3,1],...[1,2,3,4,5].map(k=>[lerp(4.3,H-.95,k/5),1+k]),[H,7]],E=l-x0,G=5.79,W=2.1,r=1.32,U=[1.49,9.94],top=6.8,ry=r*.7,yc=top-ry,q=.56,w=.5;
 const NZ=[[1.62,3.2],[4.95,6.5]],VR=[[8.4,10.55],[12,14.15],[15.55,17.85],[19.35,21.05]],dy=v=>[...NZ.map(([a,b])=>[X(v)-q,X(v)+q,a,b]),...VR.map(([a,b],i)=>[X(v)-(i===3?.44:w),X(v)+(i===3?.44:w),a,b])],stor=(a,b)=>[Math.min(X(a),X(b)),Math.max(X(a),X(b))];
 for(const[a,b,v]of[[0,G-W,U[0]],[G+W,E,U[1]]]){const[p,s]=stor(a,b);stenaF(m,p,s,-.4,H,Y,dy(v));m.push().T(X(v),0,0);cokol(m,p-X(v),s-X(v));
  // нижние окна под тяжёлой ступенчатой перемычкой, у верхних полка снизу
  for(const[a,b]of NZ)dyra(m,0,q,a,b,-.3,GR,DR,R,0);m.set(M.STONE,GR);m.box(-q-.22,3.2,0,q+.22,3.42,.09,'xXyYZ',2);m.box(-q-.36,3.42,0,q+.36,3.62,.17,'xXyYZ',2);m.box(-q-.12,1.48,0,q+.12,1.62,.13,'xXyYZ',2);m.box(-q-.3,4.76,0,q+.3,4.95,.15,'xXyYZ',2);for(const e of[-1,1])m.box(e*(q-.02)-.09,4.52,0,e*(q-.02)+.09,4.76,.1,'xXyZ',2);
  VR.forEach(([a,b],i)=>{dyra(m,0,i===3?.44:w,a,b,-.24,SV,DV,R,1);if(i===3)return;m.set(M.STONE,SV);m.box(-w-.26,a-.16,0,w+.26,a,.2,'xXyYZ',2);for(const e of[-1,1])m.box(e*(w+.08)-.07,a-.42,0,e*(w+.08)+.07,a-.16,.15,'xXyZ',2);if(!i){m.box(-w-.2,b+.16,0,w+.2,b+.3,.16,'xXyYZ',2);m.box(-w-.12,b,0,w+.12,b+.16,.07,'xXyZ',2)}});m.pop()}
 // ворота
 {const[p,s]=stor(G-W,G+W),x=X(G);stenaF(m,p,s,-.4,Y[2][0],Y,[[x-r,x+r,-.4,top]]);ugolF(m,x,r,yc,ry,Y);stenaF(m,p,s,Y[2][0],H,Y,[],1,20);m.push().T(x,0,0);cokol(m,p-x,-r);cokol(m,r,s-x);
  m.set(M.STONE,GR);bok(m,kont(0,r,-.4,yc,ry,14),0,-.62);const z=-.34;
  // перемычка с камнем, над ней окно с аркой
  m.box(-r,4.06,-.62,r,4.72,z,'yYZ',2);m.box(-r,4.6,z,r,4.72,z+.1,'yYZ',2);m.box(-.17,4.14,z,.17,4.6,z+.09,'xXyZ',2);for(const e of[-1,1])m.box(e*(r-.2)-.2,3.78,-.62,e*(r-.2)+.2,4.06,z-.03,'xXyZ',2);
  steklo(m,0,r,4.72,top,z-.02,R,1);m.set(M.SMOOTH,DR);const A=kont(0,r-.1,4.72,yc,ry-.1,14),B=kont(0,r,4.72,yc,ry,14);lic(m,A,B,z+.05);bok(m,A,z+.05,z-.02);m.box(-r+.1,4.72,z-.02,r-.1,4.82,z+.05,'YZ',9);
  // за воротами тёмный проезд
  {const g=-3.4,f=-.5;m.set(M.STONE,0x3a3639);m.quad([-r,-.02,f],[0,0,g-f],[0,4.1,0],2);m.quad([r,-.02,g],[0,0,f-g],[0,4.1,0],2);m.quad([-r,4.06,g],[2*r,0,0],[0,0,f-g],2);m.set(M.SETTS,0x4a4846);m.quad([-r,.0,0],[2*r,0,0],[0,0,g],2);m.set(M.SMOOTH,0x0b0a0a);m.quad([-r,-.02,g],[2*r,0,0],[0,4.1,0],9)}
  // решётка: прутья, завитки сверху и снизу, посередине буквы
  const g=-.52,h=3.98;for(const e of[0,1]){m.set(M.GRATE,0x17181a,5.5/255);m.quad(e?[r,.1,g]:[-r,.1,g],[e?-2*r:2*r,0,0],[0,h-.1,0],9,[0,0])}m.set(M.METAL,BLK);const br=(a,b,c,d,t=.03)=>m.box(a,b,g-t,c,d,g+t,'xXyYzZ',9);for(const e of[-1,1]){br(e*(r-.03)-.03,.02,e*(r-.03)+.03,h);br(e*.045-.03,.02,e*.045+.03,h)}for(const y of[.08,.72,1.96,2.36,3.3,h-.04])br(-r,y,r,y+.045,.024);
  for(const e of[-1,1])for(const[y,k]of[[3.62,1],[.42,1],[1.05,.8]])for(const f of[-1,1]){const c=e*.68+f*.27;zav(m,c,y,g+.02,.25*k,f>0?1:0,f*-2.1,1,.017);zav(m,c+f*.17,y-.16*k,g+.02,.1*k,.5,f*1.8,1,.013)}
  bukvy(m,'КОМПАНIЯ',-.69,2.07,.24,g+.035,.2,.56);bukvy(m,'ЗИНГЕРЪ',.7,2.07,.24,g+.035,.2,.6);
  // таблички на створке, как в жизни
  const s0=g+.04,bel=(a,b,c,d)=>{m.set(M.SMOOTH,0xe9e9e6);m.box(a,b,s0,c,d,s0+.015,'xXyYZ',9)},kr=(x,y,R,c,q,W)=>{m.set(M.SMOOTH,c);m.fan(Array.from({length:18},(_,i)=>[x+cos(i/18*2*PI)*R,y+sin(i/18*2*PI)*R]),s0+q)};bel(-.98,1.42,-.08,1.95);kr(-.53,1.79,.115,0xc4262b,.017);kr(-.53,1.79,.085,0x2c55a8,.019);m.set(M.SMOOTH,0xc4262b);m.push().T(-.53,1.79,s0+.021);for(const a of[PI/4,-PI/4]){m.push().RZ(a);m.quad([-.1,-.012,0],[.2,0,0],[0,.024,0],9);m.pop()}m.pop();m.set(M.SMOOTH,0x1c1d20);bukvy(m,'ДЕЙСТВУЮЩИЙ ВЪЕЗД',-.53,1.57,.058,s0+.02,.2,.7);bukvy(m,'МАШИНЫ НЕ ПАРКОВАТЬ',-.53,1.47,.058,s0+.02,.2,.62);
  bel(-.84,.86,-.4,1.36);kr(-.62,1.07,.15,0xc4262b,.017);kr(-.62,1.07,.118,0xe9e9e6,.019);m.set(M.SMOOTH,0x1c1d20);m.quad([-.7,1.055,s0+.021],[.16,0,0],[0,.03,0],9);m.set(M.SMOOTH,0xc4262b);m.push().T(-.62,1.07,s0+.023).RZ(-PI/4);m.quad([-.12,-.012,0],[.24,0,0],[0,.024,0],9);m.pop();m.set(M.SMOOTH,0x1c1d20);bukvy(m,'НЕ КУРИТЬ',-.62,1.26,.055,s0+.02,.2,.7);
  klinya(m,r);maska(m,top+.46,.19);parapet(m,2*W);m.light(0,3.7,-1.6,0xffd9a8,3,.2);m.pop()}
 for(const v of[2.94,8.44]){m.push().T(X(v),0,0);fonar(m);m.pop()}}
