// Предметы, которые двигаются: стаканы, книги, гитара, очки, троллейбус, трамвай, кот
import {eggProps} from './eggs.js';
import {boatProps} from './boat.js';
import {Mesh,M,hex,lerp} from './mesh.js';import {A,BOOKS,NERD} from './atlas.js';import {glassware} from './venues.js';import {car} from './city.js';import {rng} from './mesh.js';
import {razvodProps} from './razvod.js';import {linzy,cifra} from './nevskiy.js';
export function buildProps(){const m=new Mesh();const P=(n,f)=>{m.begin(n,'p');m.push();f();m.pop();m.end()};
 eggProps(P,m);
 // стаканы: начало координат — середина ладони, ось вверх
 const cups={pint:['beer',0xd9962a],ipa:['beer',0xe0a040],stout:['beer',0x1a0c06],ale:['beer',0xa8481c],cider:['beer',0xe6c860],wine:['wine',0x5a1020],white:['wine',0xe8d890],shot:['shot',0xe8c24a],shotr:['shot',0xb02428],kash:['rocks',0xe4e6da],rocks:['rocks',0xc87826],coffee:['rocks',0x2a160c],water:['rocks',0xb8c8cc],flute:['flute',0xe8d48a]};
 for(const[k,[g,c]]of Object.entries(cups))P(k,()=>{const s=g==='beer'?1.12:g==='shot'?1.25:1.1;m.S(s);glassware(m,0,g==='beer'?-.075:g==='shot'?-.035:g==='rocks'?-.045:-.06,0,g,c);if(k==='kash'){m.set(M.SMOOTH,0x8ac23c);m.push().T(.036,.036,0).RY(1.57);m.lathe([[.021,-.002],[.021,.002],[0,.002]],12);m.lathe([[0,-.002],[.021,-.002]],12);m.pop()}});
 P('bottle',()=>{m.set(M.GLOSS,0x1d3b22);m.lathe([[0,-.1],[.033,-.1],[.034,.06],[.013,.12],[.013,.16],[0,.16]],12);m.set(M.SMOOTH,0xefe8d6);m.lathe([[.035,-.06],[.035,.02]],12)});
 P('kbottle',()=>{m.set(M.GLOSS,0xbfd2c0);m.lathe([[0,0],[.042,0],[.043,.17],[.03,.215],[.014,.24],[.014,.3],[0,.3]],16);m.set(M.SMOOTH,0xf0c330);m.lathe([[.0445,.045],[.0445,.13]],16);m.set(M.SMOOTH,0x1f7a3f);m.lathe([[.0448,.07],[.0448,.105]],16);m.set(M.METAL,0x1f7a3f);m.lathe([[.016,.28],[.016,.31],[0,.31]],10)});
 for(let i=0;i<12;i++)P('book'+i,()=>{const q=i<8?i*3%BOOKS.length:BOOKS.length+i-8,r=A['bk'+q].r,b=hex(parseInt([...BOOKS,...NERD][q][2].slice(1),16));/* раскрытая книга, страницы к читателю (+y), низ к -z */for(const s of[-1,1]){m.push().RZ(s*.32);const x0=s<0?-.125:0,x1=s<0?0:.125;m.set(M.SMOOTH,0xf1e9d6);m.quad([x0+.004,.012,.088],[.117,0,0],[0,0,-.176],.05);m.set(M.SMOOTH,0xe5dcc6);m.box(x0+.004,.002,-.088,x1-.004,.0115,.088,'xXzZ',9);m.set(M.SMOOTH,b);m.quad([x1,0,.092],[-.125,0,0],[0,0,-.184],.1);m.set(M.SMOOTH,0x6f6a60);for(let k=0;k<13;k++)m.quad([x0+.014,.0126,-.07+k*.0112],[.09-(k%4===3?.03:0),0,0],[0,0,-.0022],.2);m.pop()}m.push().T(0,-.003,0);m.set(M.ATLAS,[1,1,1]);m.push().RZ(.32);m.pic([.125,-.0008,.092],[-.125,0,0],[0,0,-.184],r);m.pop();m.pop()});
 // правая кисть в хвате вокруг оси y: +x влево, +z от глаз
 const SKN=0xd6a284,KN=0xcd8f74,NL=0xe9c2ae,grip=R=>()=>{const px=-R-.016;m.set(M.SKIN,SKN);
  m.push().T(px,-.002,.0).RY(.12).S(.5,1.12,1);m.sphere(0,0,0,.0405,20);m.pop();m.push().T(px+.004,-.016,-.026).S(.72,1.1,.95);m.sphere(0,0,0,.0245,16);m.pop();
  // запястье уходит в рукав
  m.tube([[px+.002,-.004,-.012],[px-.004,-.010,-.042],[px-.010,-.014,-.072],[px-.017,-.016,-.105]],t=>lerp(.0315,.0245,Math.min(1,t*1.6)),14);
  const Y=[.0335,.0125,-.0085,-.0275],Q=[.0091,.0095,.0091,.0079],E=[10,0,4,20];for(let i=0;i<4;i++){const r=Q[i],y=Y[i],p=[[px-.002,y*.96,.006],[px-.001,y,.026]],n=9,e=E[i]+(R<.015?-40:0);for(let k=0;k<=n;k++){const a=lerp(148,e,k/n)*Math.PI/180,q=R+r*.92;p.push([Math.cos(a)*q,y-k*.0004,Math.sin(a)*q])}m.set(M.SKIN,SKN);m.tube(p,t=>r*(1.08-.2*t+.07*Math.exp(-(((t-.42)/.06)**2))+.05*Math.exp(-(((t-.74)/.05)**2))),12);const l=p[p.length-1];m.sphere(l[0],l[1],l[2],r*.885,12);for(const k of[4,8]){const c=p[k];m.set(M.SKIN,KN);m.push().T(c[0]*1.012,c[1],c[2]*1.012);m.sphere(0,0,0,r*1.012,10,r*.8);m.pop()}}
  const T=[[px+.004,-.022,-.030],[-R*.86-.006,-.006,-R*.62-.016],[-R*.5,.010,-R-.0115],[-R*.05,.023,-R-.0125],[R*.38+.004,.033,-R*.93-.0105]];m.set(M.SKIN,SKN);const C=[];for(let k=0;k<T.length-1;k++)for(let j=0;j<4;j++){const g=j/4,a=T[Math.max(0,k-1)],b=T[k],c=T[k+1],d=T[Math.min(T.length-1,k+2)];C.push([0,1,2].map(i=>.5*(2*b[i]+(c[i]-a[i])*g+(2*a[i]-5*b[i]+4*c[i]-d[i])*g*g+(3*b[i]-a[i]-3*c[i]+d[i])*g*g*g)))}C.push(T[4]);m.tube(C,t=>.0135-.0028*t+.0009*Math.exp(-(((t-.6)/.08)**2)),14);const e=T[4];m.sphere(e[0],e[1],e[2],.0107,14);m.set(M.SKIN,NL);m.push().T(e[0]-.0012,e[1]+.0018,e[2]-.0074).RZ(-.95).S(.74,1.05,.42);m.sphere(0,0,0,.0094,12);m.pop()};
 P('gripL',grip(.0365));P('gripM',grip(.0225));P('gripS',grip(.0095));
 // гранёный стакан: шестнадцать плоских граней с дужками наверху, гладкий поясок, толстые дно и стенка.
 // Стекло преломляет: у каждого ребра с одной стороны светлее, с другой темнее, середина грани прозрачная. Дальняя сторона рисуется первой
 const facet=(liq,h,coins)=>()=>{m.push().T(0,-.052,0);const n=16,A=2*Math.PI/n,NE=[.35,.38,.375],LI=[.93,.98,.97],DK=[.10,.135,.13],ri=y=>.0243+.0095*(y-.0095)/.094;
  if(liq){m.set(M.LIQUID,liq);m.lathe([[0,.0102],[ri(.0102)-.0002,.0102],[ri(h)-.0002,h],[0,h]],24)}
  if(coins){let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<coins;i++){m.set(M.CHROME,i%3?0xd9b25a:0xc9cdd0);m.push().T((r()-.5)*.022,.0112+i*.0022,(r()-.5)*.022).RX((r()-.5)*.6).RZ((r()-.5)*.6);m.lathe([[0,0],[.0105,0],[.0105,.0016],[0,.0016]],14);m.pop()}}
  m.glass=true;const Y0=.0035,Y1=.0795,R=y=>.0286+.0078*(y-Y0)/(Y1-Y0),pt=(i,f,y,o=0)=>{const a=i*A,b=a+A,q=R(y)+o;return[q*(Math.cos(a)*(1-f)+Math.cos(b)*f),y,q*(Math.sin(a)*(1-f)+Math.sin(b)*f)]},V=(p,g,c,a=.9)=>{m.set(M.GLASS,c,a);return m.v(p[0],p[1],p[2],Math.cos(g),-.1,Math.sin(g),0,0)},Q=(a,b,c,d)=>{m.tri(a,b,c);m.tri(a,c,d)};
  // стенка изнутри и низ
  m.set(M.GLASS,0xe4efec,.45);m.lathe([[ri(.0095),.0095],[ri(.1035),.1035]],24);m.set(M.GLASS,0x7f918c,.9);m.lathe([[0,.0022],[.0255,.0008],[.0279,.0025],[.0286,Y0],[.0292,.0095]],n);
  const I=[...Array(n).keys()].sort((a,b)=>Math.sin((b+.5)*A)-Math.sin((a+.5)*A));for(const i of I){const g=(i+.5)*A,e=.16,L=[[0,DK,-.9],[.05,DK,-.6],[.24,NE,0],[.76,NE,0],[.95,LI,.6],[1,LI,.9]];
   for(let k=0;k<5;k++){const mid=k===2,q=([f,c,t],y)=>V(pt(i,f,y),g+t*A*.5,mid?[.9,.96,.95]:c,mid?.6:.9);Q(q(L[k],Y0),q(L[k+1],Y0),q(L[k+1],Y1),q(L[k],Y1))}
   // дужка: грань сходит на нет под пояском
   const w=8,yy=f=>Y1+.0062*Math.sin(f*Math.PI)**.8,D=f=>{const y=yy(f);return pt(i,f,y,.0002+.0006*Math.sin(f*Math.PI))};for(let k=0;k<w;k++){const f=k/w,f2=(k+1)/w,a=D(f),b=D(f2),u=.0009;Q(V(a,g,LI),V(b,g,LI),V([b[0],b[1]+u,b[2]],g,NE),V([a[0],a[1]+u,a[2]],g,NE))}
   m.set(M.GLASS,0xe6f4f1,.6);const c=m.n,o=[D(0),D(.25),D(.5),D(.75),D(1)];for(const p of o)V(p,g,[.9,.96,.95],.6);m.tri(c,c+4,c+1);m.tri(c+1,c+4,c+3);m.tri(c+1,c+3,c+2)}
  // светлое кольцо дна сквозь стенку, поясок и скруглённый край
  m.set(M.GLASS,0xdfe9e6,.9);m.lathe([[.0225,.0098],[.0247,.0108]],24);m.set(M.GLASS,0xe9f5f2,.6);m.lathe([[.0366,Y1],[.0370,.092],[.0373,.1032]],32);
  m.set(M.GLASS,0xf4fbf9,.9);m.lathe([[.0373,.1026],[.0370,.1043],[.0361,.1050],[.0350,.1047],[.0343,.1036]],32);m.glass=false;m.pop()};
 P('cup',facet(0,0,0));P('cupc',facet(0,0,9));P('cupw',facet(0x5a1020,.072,0));P('cupg',facet(0xe8d48a,.072,0));P('cupt',facet(0x8a3c10,.072,0));P('cupr',facet(0xa8babc,.05,0));
 // лифт в доме Зингера: створка и стрелка
 P('ldoor',()=>{m.set(M.COPPER,0xb98a4a);m.box(0,0,-.018,.55,2.15,.018,'xXyYzZ',1);m.set(M.WOOD,0x6d3f24);for(const z of[-.02,.0195]){for(const[y0,y1]of[[.12,.95],[1.07,2.03]])m.box(.07,y0,z,.48,y1,z+.0008,z<0?'z':'Z',1)}m.set(M.COPPER,0xd2a562);for(const z of[-.024,.02])m.box(.44,1.0,z,.52,1.03,z+.004,'xXyYzZ',1)});
 P('larrow',()=>{m.set(M.METAL,0x18120c);m.box(-.006,-.03,0,.006,.2,.004,'xXyYZ',1);m.push().T(0,0,.004);m.sphere(0,0,0,.016,8,.016);m.pop()});
 P('coin',()=>{m.set(M.CHROME,0xe0b858);m.lathe([[0,-.001],[.0125,-.001],[.0125,.001],[0,.001]],16)});
 P('flask',()=>{m.set(M.CARPAINT,0x2f5a44);m.lathe([[0,-.13],[.037,-.13],[.037,.08],[.024,.105],[.024,.115]],18);m.set(M.CHROME,0xc9cdd0);m.lathe([[.038,-.128],[.038,-.112]],18);m.lathe([[.026,.112],[.026,.15],[0,.152]],16)});
 // зонт: спицы, восемь клиньев, ручка-крюк
 const umb=(R,dep,y,inv,col=0x101218)=>()=>{m.set(M.CHROME,0xb9bdc0);m.tube([[0,-.02,0],[0,y+.03,0]],.0045,6);m.set(M.WOOD,0x6a3a1c);const p=[];for(let i=0;i<=9;i++){const a=i/9*Math.PI*1.1;p.push([.028-Math.cos(a)*.028,-.1-Math.sin(a)*.03,0])}m.tube([[0,-.0,0],[0,-.1,0],...p.slice(1)],.0095,8);const N=8,E=(a,t)=>{const r=R*Math.sin(t*1.45)/Math.sin(1.45),k=inv?-1:1;return[Math.cos(a)*r,y-k*dep*(1-Math.cos(t*1.45))/(1-Math.cos(1.45)),Math.sin(a)*r]};for(let i=0;i<N;i++){const a0=i/N*6.2832,a1=(i+1)/N*6.2832;for(const s of[0,1]){m.set(M.SMOOTH,col);const g=5,q=9,b=m.n;for(let j=0;j<=q;j++)for(let k=0;k<=g;k++){const f=k/g,t=j/q,A=E(a0,t),B=E(a1,t),sag=Math.sin(f*Math.PI)*t*t,x=lerp(A[0],B[0],f),z=lerp(A[2],B[2],f),h=lerp(A[1],B[1],f)+sag*.03*(inv?-1:1),n=Math.hypot(x*.55,1,z*.55),d=s?-1:1;m.v(x*(1-(j===q?sag*.05:0)),h,z*(1-(j===q?sag*.05:0)),d*(inv?-x:x)*.55/n,d/n,d*(inv?-z:z)*.55/n,f*.3,t*.5)}for(let j=0;j<q;j++)for(let k=0;k<g;k++){const c=b+j*(g+1)+k,e=c+g+1;s?(m.tri(c,e+1,c+1),m.tri(c,e,e+1)):(m.tri(c,c+1,e+1),m.tri(c,e+1,e))}}m.set(M.CHROME,0x9fa4a8);const r=[];for(let j=0;j<=6;j++){const c=E(a0,j/6);r.push([c[0],c[1]-.006,c[2]])}m.tube(r,.002,4);const h=E(a0,.5);m.tube([[0,y-(inv?-.02:.22),0],[h[0],h[1]-.004,h[2]]],.0018,4)}};
 P('umb',umb(.54,.24,.74,0));P('umb1',umb(.52,.23,.8,0,0x5a1a1c));P('umb2',umb(.52,.23,.8,0,0x1d2c48));P('umb3',umb(.52,.23,.8,0,0x15171b));P('umb4',umb(.50,.22,.8,0,0x8a7a5e));P('umbx',umb(.46,.2,.6,1));P('umbc',()=>{m.set(M.WOOD,0x6a3a1c);const p=[[0,.02,0],[0,.1,0]];for(let i=1;i<=9;i++){const a=i/9*Math.PI*1.1;p.push([.028-Math.cos(a)*.028,.1+Math.sin(a)*.03,0])}m.tube(p,.0095,8);m.set(M.SMOOTH,0x101218);m.tube([[0,.03,0],[0,-.05,0],[0,-.3,0],[0,-.56,0]],t=>.024-.018*t,10);m.set(M.CHROME,0xb9bdc0);m.tube([[0,-.55,0],[0,-.62,0]],.004,6)});
 // шаверма: лаваш, полосы гриля, фольга, начинка сверху
 P('shaw',()=>{m.push().S(1.12);const L=[[0,-.1],[.022,-.1],[.03,-.06],[.036,.0],[.039,.07],[.036,.084],[.026,.088]];m.set(M.SMOOTH,0xd8b98c);m.lathe(L.map(q=>[q[0],q[1]]),22);m.set(M.CHROME,0xc6ccd0);const f=[];for(let i=0;i<=20;i++){f.push(i)}for(let i=0;i<20;i++){const a=i/20*6.2832,b=(i+1)/20*6.2832,h=y=>y+Math.sin(i*2.7)*.006;const R1=.0385+(i%2)*.0016,R0=.024;m.quad([Math.cos(b)*R0,-.102,Math.sin(b)*R0],[(Math.cos(a)-Math.cos(b))*R0,0,(Math.sin(a)-Math.sin(b))*R0],[Math.cos(b)*(R1-R0),.1+h(0),Math.sin(b)*(R1-R0)],1)}m.set(M.SMOOTH,0x8a5224);for(let k=0;k<3;k++){const p=[];for(let i=0;i<=8;i++){const a=2.2+k*.5+i*.12;p.push([Math.cos(a)*.0385,.03+k*.012+i*.0035,Math.sin(a)*.0385])}m.tube(p,.0018,4)}let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;m.set(M.SMOOTH,0xefe6cf);m.sphere(0,.078,0,.031,16,.010);for(let i=0;i<64;i++){const a=r()*6.28,q=Math.sqrt(r())*.0285,c=i%8;m.set(c<3?M.LEATHER:M.SMOOTH,[0x8a5028,0xa4673a,0x7a4522,0xdfe3c2,0xb8c98a,0xb8321f,0x6f9a44,0xf2ead6][c]);m.push().T(Math.cos(a)*q,.084+r()*.008,Math.sin(a)*q).RY(r()*6).RZ((r()-.5)*1.2);c===5?m.lathe([[0,-.0012],[.0075,-.0012],[.0075,.0012],[0,.0012]],10):m.box(-.0085,-.0016,-.0026,.0085,.0022,.0026,'xXyYzZ',9);m.pop()}m.set(M.SMOOTH,0xb98a52);for(let i=0;i<26;i++){const a=r()*6.28,y=.0+r()*.066,R0=.0366+y*.03;m.push().T(Math.cos(a)*R0,y,Math.sin(a)*R0);m.sphere(0,0,0,.0026+r()*.0022,6,.002);m.pop()}m.pop()});
 // пышка в салфетке
 P('pysh',()=>{m.push().T(-.002,.062,.0).RX(1.28).S(1.12);const N=30,K=14,b=m.n;for(let i=0;i<=N;i++)for(let j=0;j<=K;j++){const a=i/N*6.2832,q=j/K*6.2832,w=.0205+.0016*Math.sin(a*5)+.001*Math.sin(a*11+q),R=.036+w*Math.cos(q);m.set(M.SMOOTH,Math.sin(q+.5*Math.sin(a*7))<.35?0xf6f0e4:0xb87a3c);m.v(Math.cos(a)*R,.004+w*Math.sin(q),Math.sin(a)*R,Math.cos(a)*Math.cos(q),Math.sin(q),Math.sin(a)*Math.cos(q),a*.05,q*.02)}for(let i=0;i<N;i++)for(let j=0;j<K;j++){const c=b+i*(K+1)+j,e=c+K+1;m.tri(c,c+1,e+1);m.tri(c,e+1,e)}m.pop();/* салфетка */m.set(M.SMOOTH,0xf3f1ea);for(const s of[1,-1]){const w=(x,y)=>.022*Math.min(1,(y+.03)/.07)+.004*Math.sin(x*90+s)+.003;const c=m.n;for(const f of[1,-1])for(let i=0;i<=8;i++)for(let j=0;j<=6;j++){const u=i/8*2-1,q=j/6,y=-.045+q*.095+.012*Math.abs(u)*q,x=u*(.010+.042*q);m.v(x,y,s*w(x,y),0,.1,s*f,x,y)}const W=7;for(const f of[0,1])for(let i=0;i<8;i++)for(let j=0;j<6;j++){const a=c+f*63+i*W+j,b=a+W;(s>0)===(f===0)?(m.tri(a,b,b+1),m.tri(a,b+1,a+1)):(m.tri(a,b+1,b),m.tri(a,a+1,b+1))}}});
 // корюшка в газетном кульке
 P('kor',()=>{m.push().S(1.1);m.set(M.SMOOTH,0xe9e4d6);const n=22,b=m.n;for(const s of[1,-1]){const c=m.n;for(let i=0;i<=n;i++)for(const k of[0,1]){const a=i/n*6.2832,r=k?.05+.006*Math.sin(a*2):.012,y=k?.075+.02*Math.sin(a+.6):-.12;m.set(M.SMOOTH,k?0xe9e4d6:0xd2ccbc);m.v(Math.cos(a)*r,y,Math.sin(a)*r,s*Math.cos(a),s*-.2,s*Math.sin(a),a*.05,y)}for(let i=0;i<n;i++){const q=c+i*2;s>0?(m.tri(q,q+1,q+3),m.tri(q,q+3,q+2)):(m.tri(q,q+3,q+1),m.tri(q,q+2,q+3))}}m.set(M.SMOOTH,0x4a4844);for(let c=0;c<6;c++)for(let l=0;l<9;l++){const a0=c/6*6.28+.12,p=[];for(let k=0;k<=4;k++){const a=a0+k*.19*(l%4===3?.6:1),y=-.05+l*.0135,r=lerp(.012,.05,(y+.12)/.195)+.0012;p.push([Math.cos(a)*r,y,Math.sin(a)*r])}m.tube(p,.0011,3)}
  for(const[x,z,h,a]of[[.012,.006,.045,.2],[-.016,.012,.06,-.3],[.004,-.018,.052,.1],[-.012,-.012,.034,-.15],[.024,-.008,.03,.35]]){m.push().T(x,.05,z).RZ(-a).RY(a*9);m.push().S(.62,1,1);m.set(M.GLOSS,0xa3adaa);m.tube([[0,-.05,0],[0,-.01,0],[0,h*.6,0],[0,h,0],[0,h+.022,0]],t=>t<.6?.0135:.0135*(1-(t-.6)*1.9),9);m.set(M.GLOSS,0x4e5a48);m.tube([[0,-.05,.009],[0,h*.6,.0095],[0,h+.012,.004]],.0058,6);m.pop();for(const s of[-1,1]){m.set(M.GLOSS,0xe8e6da);m.sphere(s*.0056,h+.004,0,.0031,8);m.set(M.GLOSS,0x0a0a0a);m.sphere(s*.0074,h+.004,0,.0017,6)}m.pop()}m.pop()});
 P('cig',()=>{m.set(M.SMOOTH,0xf4f0e8);m.tube([[0,0,.0],[0,.01,.055]],.0036,6);m.set(M.SMOOTH,0xc98a45);m.tube([[0,-.003,-.02],[0,0,0]],.0037,6);m.set(M.EMIT,0xff5a1a,.9);m.sphere(0,.011,.057,.0042,6)});
 P('phone',()=>{m.set(M.GLOSS,0x121314);m.rbox(-.036,-.074,-.004,.036,.074,.004,.003);m.set(M.EMIT,0xbcd6ff,.35);m.quad([-.033,-.068,.0045],[.066,0,0],[0,.136,0],1)});
 P('guitar',()=>{m.set(M.WOOD,0xc98a4a);const o=[];for(let i=0;i<=28;i++){const a=i/28*Math.PI*2,r=.155+.045*Math.cos(2*a)+.02*Math.cos(a);o.push([Math.cos(a)*r*1.3,Math.sin(a)*r])}m.fan(o,.05,1);m.fan(o,-.05,-1);m.set(M.WOOD,0x6b3a1c);for(let i=0;i<28;i++){const a=o[i],b=o[i+1];m.quad([a[0],a[1],-.05],[b[0]-a[0],b[1]-a[1],0],[0,0,.1],9);m.quad([b[0],b[1],-.05],[a[0]-b[0],a[1]-b[1],0],[0,0,.1],9)}m.set(M.SMOOTH,0x120a06);m.push().T(-.08,0,.0505);const c=[];for(let i=0;i<18;i++)c.push([Math.cos(i/18*6.283)*.048,Math.sin(i/18*6.283)*.048]);m.fan(c,0,1);m.pop();m.set(M.WOOD,0x3a2012);m.rbox(-.68,-.026,.03,-.12,.026,.058,.006);m.rbox(-.84,-.036,.02,-.68,.036,.045,.006);m.rbox(.09,-.05,.05,.12,.05,.06,.003);m.set(M.CHROME,0xd8d4c4);for(let i=0;i<6;i++)m.tube([[-.78,-.018+i*.0072,.05],[-.68,-.018+i*.0072,.062],[.105,-.022+i*.0088,.064]],.0009,3)});
 boatProps(P,m);
 // очки и наушники — в осях головы, метры
 P('glasses',()=>{m.set(M.GLOSS,0x141210);for(const s of[-1,1]){const p=[];for(let i=0;i<20;i++){const a=i/20*6.283;p.push([s*.033+Math.cos(a)*.0225,.001+Math.sin(a)*.0195,.083-.004*Math.abs(Math.cos(a))])}m.tube(p,.0016,5,true);m.tube([[s*.055,.005,.081],[s*.072,.007,.06],[s*.078,.004,-.005],[s*.077,-.016,-.02]],.0015,5)}m.tube([[-.0105,.004,.084],[0,.007,.086],[.0105,.004,.084]],.0015,5);m.glass=true;m.set(M.GLASS,0xe8f2f4,.1);for(const s of[-1,1]){const p=[];for(let i=0;i<16;i++)p.push([s*.033+Math.cos(i/16*6.283)*.022,.001+Math.sin(i/16*6.283)*.019]);m.fan(p,.082,1)}m.glass=false});
 // распущенные волосы до плеч: пряди от висков и макушки за уши; низ шейдер кладёт на плечи
 P('phones',()=>{m.set(M.GLOSS,0x17181a);const p=[];for(let i=0;i<=16;i++){const a=Math.PI*i/16;p.push([Math.cos(a)*.094,.03+Math.sin(a)*.112,-.012])}m.tube(p,.008,7);for(const s of[-1,1]){m.push().T(s*.09,-.004,-.012).RZ(-s*Math.PI/2);m.lathe([[0,-.012],[.036,-.012],[.04,0],[.036,.018],[.028,.028],[0,.028]],16);m.pop()}});
 P('tray',()=>{m.set(M.METAL,0x8a5a32);m.lathe([[0,0],[.16,0],[.17,.012],[.165,.013],[.155,.004],[0,.004]],24)});
 // шляпа для монет, чехол
 P('case',()=>{m.set(M.LEATHER,0x17181a);m.rbox(-.55,0,-.2,.55,.07,.2,.02,.3);m.set(M.LEATHER,0x7a1c24);m.quad([-.52,.072,.17],[1.04,0,0],[0,0,-.34],.3);m.set(M.COPPER,0xd8a850);let s=5;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<26;i++){m.push().T((r()-.5)*.8,.074+r()*.004,(r()-.5)*.26);m.lathe([[.011,0],[.011,.002],[0,.002]],8);m.pop()}});
 // вагон: нос к +x, начало на земле по центру
 const wagon=(n,L,W,H,c1,c2,num,tram)=>P(n,()=>{const y0=.32,b=.9;const S=[[W/2-.03,y0],[W/2,y0+.25],[W/2,H-.45],[W/2-.12,H-.16],[W/2-.45,H],[0,H+.03]];for(const s of[-1,1]){for(let i=0;i<S.length-1;i++){const[a,p]=S[i],[e,q]=S[i+1];const win=i===1;const Z=s*a,Z2=s*e;if(!win){m.set(M.CARPAINT,i===0?c1:c2);s>0?m.quad([-L/2,p,Z],[L,0,0],[0,q-p,Z2-Z],1):m.quad([L/2,p,Z],[-L,0,0],[0,q-p,Z2-Z],1);continue}
    m.set(M.CARPAINT,c1);const o=(y,h)=>s>0?m.quad([-L/2,y,Z],[L,0,0],[0,h,0],1):m.quad([L/2,y,Z],[-L,0,0],[0,h,0],1);o(p,b+.33-p);m.set(M.CARPAINT,c2);o(q-.28,.28);const n2=Math.round(L/1.35),w=L/n2;for(let k=0;k<n2;k++){const x=-L/2+k*w;m.set(M.CARPAINT,c2);const e2=.06;for(const[xa,xb]of[[x,x+e2],[x+w-e2,x+w]])s>0?m.quad([xa,b+.33,Z],[xb-xa,0,0],[0,q-.28-b-.33,0],1):m.quad([xb,b+.33,Z],[xa-xb,0,0],[0,q-.28-b-.33,0],1)}
    m.set(M.GLASS,0xdfe9ea,.12);m.glass=true;o(b+.33,q-.28-b-.33);m.glass=false}}
  for(const s of[-1,1]){m.set(M.CARPAINT,c1);const X=s*L/2,f=(y0,y1,z0,z1)=>s>0?m.quad([X,y0,z1],[0,0,z0-z1],[0,y1-y0,0],1):m.quad([X,y0,z0],[0,0,z1-z0],[0,y1-y0,0],1);f(y0,1.15,-W/2,W/2);m.set(M.CARPAINT,c2);f(H-.5,H-.05,-W/2+.15,W/2-.15);f(1.15,H-.5,-W/2,-W/2+.09);f(1.15,H-.5,W/2-.09,W/2);m.glass=true;m.set(M.GLASS,0xdfe9ea,.12);f(1.15,H-.5,-W/2+.09,W/2-.09);m.glass=false;for(const z of[-W/2+.3,W/2-.3]){m.set(M.EMIT,s>0?0xfff0cc:0xff2a1a,s>0?1:.7);m.push().T(X+s*.01,.75,z).RZ(-s*Math.PI/2);m.lathe([[.11,0],[.08,.03],[0,.04]],12);m.pop()}
   m.set(M.EMIT,0xffb020,.6);if(s>0){m.quad([X+.012,H-.42,.75],[0,0,-1.5],[0,.26,0],1)}}
  // обшивка изнутри: панель под окном, подоконник, стойки, верх
  {const n2=Math.round(L/1.35),w=L/n2,q=(s,x,y,l,h,z)=>s>0?m.quad([x+l,y,z],[-l,0,0],[0,h,0],3):m.quad([x,y,-z],[l,0,0],[0,h,0],3),zi=W/2-.045;for(const s of[-1,1]){m.set(M.WOOD,tram?0xb98a55:0xb9b4a4);q(s,-L/2,y0+.04,L,b+.29-y0,zi);m.set(M.CHROME,0xb8bcbe);m.box(-L/2,b+.3,s*zi-.03,L/2,b+.345,s*zi+.03,'yzZ',4);m.set(M.SMOOTH,0xe8e2d0);q(s,-L/2,H-.73,L,.33,zi-.01);/* скос к потолку */for(const[y,z,h,d]of[[H-.4,zi-.01,.2,-.11],[H-.2,zi-.12,.1,W/2-.3-zi+.12]])s>0?m.quad([L/2,y,z],[-L,0,0],[0,h,d],1):m.quad([-L/2,y,-z],[L,0,0],[0,h,-d],1);for(let k=0;k<=n2;k++){const x=-L/2+k*w;m.box(x-.05,b+.33,s*zi-.03,x+.05,H-.7,s*zi+.03,'xXzZ',3)}m.set(M.METAL,0x8d9294);for(let k=0;k<n2;k++)m.box(-L/2+k*w+.05,H-1.02,s*zi-.012,-L/2+k*w+w-.05,H-.995,s*zi+.012,'yYzZ',3)}}
  // торцы изнутри: панель под окном, стойки по краям и верх — без них вагон просвечивает насквозь
  for(const s of[-1,1]){const X=s*(L/2-.05),Z=W/2-.045,f=(y0,y1,z0,z1)=>s>0?m.quad([X,y0,z0],[0,0,z1-z0],[0,y1-y0,0],1):m.quad([X,y0,z1],[0,0,z0-z1],[0,y1-y0,0],1);m.set(M.WOOD,tram?0xb98a55:0xb9b4a4);f(y0+.04,1.13,-Z,Z);m.set(M.CHROME,0xb8bcbe);m.box(X-.03,1.12,-Z,X+.03,1.165,Z,'xXY',4);m.set(M.SMOOTH,0xe8e2d0);f(1.15,H-.5,-Z,-Z+.11);f(1.15,H-.5,Z-.11,Z);f(H-.52,H-.4,-Z,Z);f(H-.4,H-.2,-Z+.06,Z-.06);f(H-.2,H-.09,-W/2+.24,W/2-.24)}
  m.set(M.EMIT,0x6a665c,.41);m.quad([-L/2,H-.1,-W/2+.3],[L,0,0],[0,0,W-.6],1);m.set(M.SMOOTH,0x3a3c3e);m.quad([-L/2,y0+.04,W/2-.05],[L,0,0],[0,0,-W+.1],1);m.set(M.EMIT,0xfff0d8,.8);for(let x=-L/2+1;x<L/2-.8;x+=1.7)for(const z of[-.6,.6])m.box(x,H-.14,z-.07,x+1,H-.11,z+.07,'yxXzZ',9);
  m.set(M.LEATHER,tram?0x7a3a28:0x2b5a8a);for(let x=-L/2+1.2;x<L/2-1.6;x+=.85)for(const z of[-W/2+.42,W/2-.42]){m.rbox(x,.75,z-.22,x+.42,.85,z+.22,.03,.4);m.rbox(x-.03,.8,z-.22,x+.05,1.3,z+.22,.03,.4)}m.set(M.CHROME,0xc8ccce);for(const z of[-.55,.55])m.tube([[-L/2+.6,2.02,z],[L/2-1,2.02,z]],.016,6);
  m.set(M.LEATHER,0x101112);for(const x of tram?[-L*.33,-L*.33+1.6,L*.33-1.6,L*.33]:[-L*.27,L*.3])for(const s of[-1,1]){m.push().T(x,tram?.36:.48,s*(W/2-.14)).RX(Math.PI/2);const r=tram?.35:.47;m.lathe([[0,-.14],[r-.03,-.14],[r,-.1],[r,.1],[r-.03,.14],[0,.14]],18);m.pop()}
  m.set(M.METAL,0x2a2c2e);if(tram){m.tube([[-.8,H,.6],[.5,H+1,.6],[0,5.8,.0]],.025,5);m.tube([[-.8,H,-.6],[.5,H+1,-.6],[0,5.8,.0]],.025,5);m.tube([[0,5.82,-.75],[0,5.82,.75]],.02,5)}});
 wagon('troll',11.4,2.5,3.05,0x2f6fb0,0xf0ece0,'3',false);
 // штанги троллейбуса: основание в нуле, концы у проводов в 5,4 м позади. Огни светофоров у Казанского моста и цифры обратного счёта
 P('shtan',()=>{m.set(M.METAL,0x2a2c2e);for(const z of[-.3,.3])m.tube([[0,0,z],[-5.4,2.83,z]],.022,5)});for(const k of'rygRG')P('sv'+k,()=>linzy(m,k));for(const k of'RG')for(let i=0;i<10;i++)P('cf'+k+i,()=>cifra(m,i,k));P('tram',()=>peterTram(m));
 // машины в потоке
 const R=rng(5);[[0xf2b705,3],[0x24364f,1],[0xd9dadb,4]].forEach(([c,k],i)=>P('car'+i,()=>car(m,R,0,0,0,c,k,{run:1,seed:i})));
 // те же, но стоят: без водителя и огней
 [[0x24364f,1],[0xd9dadb,4],[0x3a3d42,7],[0x8b1f1c,7]].forEach(([c,k],i)=>P('car'+(i+1)+'p',()=>car(m,R,0,0,0,c,k,{seed:i+3})));
 avtobus(P,m);
 // кот
 P('cat',()=>{m.set(M.LEATHER,0xb06a34);m.push().T(0,.16,0).S(1,.95,1.5);m.sphere(0,0,0,.085,14);m.pop();m.push().T(0,.13,-.06);m.sphere(0,0,0,.1,14);m.pop();m.push().T(0,.285,.115);m.sphere(0,0,0,.062,14);for(const s of[-1,1]){m.push().T(s*.036,.045,0).RZ(-s*.25);m.lathe([[.021,0],[.0,.045]],6);m.pop();m.set(M.EMIT,0x9ad04a,.18);m.sphere(s*.024,.012,.053,.0085,8);m.set(M.LEATHER,0xb06a34)}m.set(M.SMOOTH,0xf0e6da);m.sphere(0,-.018,.052,.02,8);m.pop();m.set(M.LEATHER,0xb06a34);for(const s of[-1,1])m.tube([[s*.04,.2,.1],[s*.04,.08,.13],[s*.04,.005,.14]],.02,7);m.tube([[0,.06,-.15],[.1,.03,-.19],[.17,.03,-.08],[.15,.03,.04]],t=>.022-t*.008,7)});
 nevaProps(P,m);
 razvodProps(P,m);// разводка Троицкого моста
 return m}
import {nevaProps} from './nevaeggs.js';
// белый туристический автобус, перёд — на +x: стоят у Мраморного дворца. Без надписей
function avtobus(P,m){const {PI,sin,cos,min,max}=Math,W=1.27,WH=0xeceeee,GL=0x12161a;P('avtobus',()=>{
 // обвод сверху: сзади налево вперёд и обратно; f — насколько перёд отступает на этой высоте
 const ob=(d,f)=>{const o=[],X=5.98-f-d,Z=W-d,x0=-5.95+d*.6,r=.42,q=.2;for(let i=0;i<=2;i++){const a=PI+i/2*PI/2;o.push([x0+q+cos(a)*q,-Z+q+sin(a)*q,cos(a),sin(a)])}o.push([-2,-Z,0,-1],[2,-Z,0,-1]);for(let i=0;i<=4;i++){const a=-PI/2+i/4*PI/2;o.push([X-r+cos(a)*r,-Z+r+sin(a)*r,cos(a),sin(a)])}const n=o.length;for(let i=n-1;i>=0;i--)o.push([o[i][0],-o[i][1],o[i][2],-o[i][3]]);return o};
 const F=y=>y<1.1?.05*(1.1-y)*(1.1-y):.15*(y-1.1)*(.35+.33*(y-1.1)),lo=(Y,mt,c,a,i0=0,i1=99,e=0)=>{m.set(mt,c,a);const b=m.n;let w=0;for(const[y,d,ny]of Y){const L=ob(d-e,F(y)).slice(i0,i1);w=L.length;for(const[x,z,u,v]of L)m.v(x,y,z,u*(1-abs(ny)*.7),ny,v*(1-abs(ny)*.7),x+z,y)}for(let j=0;j<Y.length-1;j++)for(let i=0;i<(i1>50?w:w-1);i++){const p=b+j*w+i,r=b+j*w+(i+1)%w;m.tri(p,p+w,r+w);m.tri(p,r+w,r)}return[b,w]},abs=Math.abs;
 const Y=[[.3,.05,-.3],[.42,0,0],[1.1,0,0],[1.7,0,0],[2.4,0,0],[3.0,0,.02],[3.25,.02,.12],[3.42,.09,.5],[3.52,.22,.85],[3.56,.5,1]];const[b,w]=lo(Y,M.CARPAINT,WH);{const c=m.v(-1,3.57,0,0,1,0,0,0),t=b+(Y.length-1)*w;for(let i=0;i<w;i++)m.tri(t+i,c,t+(i+1)%w)}
 // низ сзади-спереди тёмный, лобовое стекло от борта до борта, стёкла по бортам одной лентой
 lo([[.26,.06,0],[.44,-.0,0]],M.SMOOTH,0x24272a,1,0,99,.006);const n=ob(0,0).length;lo([[1.02,0,0],[1.6,0,0],[2.3,0,0],[3.02,0,0]],M.GLOSS,GL,1,5,n-5,.008);
 for(const s of[-1,1]){const z=s*(W+.007),k=(x0,x1,y0,y1,mt,c,a=1,e=0)=>{m.set(mt,c,a);s>0?m.quad([x0,y0,z+e],[x1-x0,0,0],[0,y1-y0,0],3):m.quad([x1,y0,z-e],[x0-x1,0,0],[0,y1-y0,0],3)};k(-5.55,5.34,1.62,2.86,M.GLOSS,GL);for(let i=0;i<7;i++)k(-5.55+(i+.85)*1.55,-5.55+(i+.85)*1.55+.025,1.62,2.86,M.GLOSS,0x2c3338,1,.003);k(-5.7,5.3,1.405,1.42,M.SMOOTH,0x8f9596);for(const x of[-1.75,-.45,.85])k(x,x+.012,.46,1.4,M.SMOOTH,0x8f9596);
  // колёса и арки
  for(const x of[-2.95,3.05]){m.set(M.SMOOTH,0x101214);const c=m.v(x,.5,z+s*.004,0,0,s,0,0);for(let i=0;i<=10;i++){const a=PI*i/10;m.v(x+cos(a)*.62,.42+sin(a)*.62,z+s*.004,0,0,s,cos(a),sin(a))}for(let i=0;i<10;i++)s>0?m.tri(c,c+1+i,c+2+i):m.tri(c,c+2+i,c+1+i);m.push().T(x,.5,s*(W-.13)).RX(s*PI/2);m.set(M.SMOOTH,0x17181a);m.lathe([[.5,-.16],[.5,.10],[.44,.145],[.30,.11]],16);m.set(M.METAL,0xb4b8ba,.45);m.lathe([[0,.06],[.12,.07],[.15,.03],[.27,.05],[.31,.115]].reverse(),14);m.pop()}
  // фары, фонари, зеркала-«уши»
  m.set(M.GLOSS,0xdfe6ea);m.box(5.55,.66,s*.98-.17,5.93,.86,s*.98+.17,'XYzZ',2);m.set(M.GLOSS,0x7a1210);m.box(-5.972,.9,s*1.02-.1,-5.9,1.5,s*1.02+.1,'xzZY',2);m.set(M.SMOOTH,0x15181a);m.tube([[5.35,3.18,s*1.12],[5.78,3.2,s*1.34],[6.05,2.98,s*1.42]],.028,4);m.rbox(5.97,2.36,s*1.42-.12,6.13,2.98,s*1.42+.12,.04,.4)}
 m.set(M.GLOSS,GL);m.quad([-5.957,1.75,-.95],[0,0,1.9],[0,1.05,0],3);m.set(M.SMOOTH,0xd9dcdc);m.box(5.9,.42,-.26,5.965,.54,.26,'XYyzZ',2)})}
// сквер у Исаакия: розы и пледы
import {props as isaProps} from './isaac_play.js';const props0=buildProps;buildProps=()=>{const m=props0();isaProps(m);return m};

// Односекционный петербургский вагон. Ось и шаг рядов заданы поездкой в game.js.
// Силуэт набран поясами, окна остаются прозрачными из салона. Весь вагон — одна вещь.
function peterTram(m){
 const red=0xad2927,milk=0xe9dfc6,rubber=0x20282b,steel=0x737876,pi=Math.PI;
 const box=(x,y,z,X,Y,Z,f)=>m.box(x,y,z,X,Y,Z,f,20),tube=(p,r)=>m.tube(p,r,5);
 const paint=c=>m.set(M.CARPAINT,c),metal=c=>m.set(M.METAL,c);
 // Две половины контура, от середины борта до следующей середины. На торцах — две фаски и наклон стекла.
 const ring=(y,w,x)=>[[0,y,w],[6.68,y,w],[6.68+.65*(x-6.68),y,w-.088],[x,y,w-.37],[x,y,.37-w],[6.68+.65*(x-6.68),y,.088-w],[6.68,y,-w],[0,y,-w]];
 const strip=(a,b,c,d)=>{
  const u=b.map((v,i)=>v-a[i]),v=d.map((v,i)=>v-a[i]);
  const x=u[1]*v[2]-u[2]*v[1],y=u[2]*v[0]-u[0]*v[2],z=u[0]*v[1]-u[1]*v[0],l=Math.hypot(x,y,z);
  const k=m.n;for(const [i,p] of [a,b,c,d].entries())m.v(...p,x/l,y/l,z/l,i===1||i===2?1:0,i>1?1:0);
  m.tri(k,k+1,k+2);m.tri(k,k+2,k+3)
 };
 for(const s of [1,-1]){
  m.push().RY(s<0?pi:0);
  let lo=ring(.34,1.17,7.12);
  for(const [y,w,x,c] of [[.44,1.23,7.21,0x552223],[.57,1.27,7.29,red],[.64,1.27,7.29,0x822120],[1.04,1.27,7.29,red],[1.1,1.27,7.29,milk],[1.18,1.27,7.29,red],[1.21,1.27,7.29,steel],[1.25,1.27,7.29,rubber],[2.46,1.27,7.15,null],[2.52,1.27,7.15,rubber],[2.8,1.27,7.15,milk],[2.85,1.27,7.15,red],[2.995,1.17,7.09,milk],[3.09,.98,6.99,0x898680],[3.12,.78,6.88,0x989791]]){
   const hi=ring(y,w,x);
   for(let i=0;i<7;i++){
    m.glass=c===null&&i!==2&&i!==4;
    if(m.glass)m.set(M.GLASS,0x799093,.29);else paint(c??milk);
    strip(lo[i],lo[i+1],hi[i+1],hi[i]);
   }
   m.glass=false;lo=hi
  }
  m.set(M.SMOOTH,0x989791);m.quad([0,3.12,.78],[6.68,0,0],[0,0,-1.56],9);strip(lo[1],lo[2],lo[5],lo[6]);strip(lo[2],lo[3],lo[4],lo[5]);
  // Кабина, подоконник, резиновый переплёт и дворники
  metal(rubber);box(6.71,1.16,-.94,7.26,1.255,.94);
  m.quad([7.302,1.25,.019],[0,0,-.038],[-.14,1.21,0],3);
  for(const z of [-.47,.47]){
   tube([[7.33,1.22,z-.11],[7.25,2,z+.19]],.014);
   tube([[7.31,1.47,z+.21],[7.217,2.32,z+.18]],.016)
  }
  metal(0x242a2a);box(7.13,2.51,-.43,7.173,2.81,.43);
  // Световой номер маршрута «3» под козырьком.
  m.set(M.EMIT,0xffcf77,.44);
  for(const y of [2.55,2.645,2.74])m.quad([7.18,y,.082],[0,0,-.164],[0,.03,0],2);
  m.quad([7.18,2.55,-.05],[0,0,-.032],[0,.22,0],2);
  for(const z of [-.755,.755]){
   m.push().T(7.279,.833,z).RZ(-pi/2);
   metal(rubber);m.lathe([[.159,0],[.15,.041],[.132,.055]],14);
   m.set(M.CHROME,0xb6b8b5);m.lathe([[.132,.055],[.105,.055]],14);
   m.set(M.EMIT,s>0?0xffe4b0:0xe22e1d,s>0?.66:.47);m.lathe([[.105,.055],[0,.067]],14);m.pop();
   m.set(M.EMIT,0xffae45,.41);box(7.147,2.61,z-.052,7.17,2.673,z+.052)
  }
  metal(rubber);box(7.24,.401,-.9,7.35,.544,.9);metal(steel);box(7.28,.488,-.84,7.357,.508,.84);
  metal(0x414346);box(6.8,.175,-.13,7.32,.345,.13);box(7.29,.163,-.219,7.36,.36,.219);
  // Торец изнутри повторяет фаски кузова, чуть внутрь: панель под стеклом, угловые стойки и верх до самого потолка
  const lining=(L,I)=>{for(let k=1;k<L.length;k++){const a=ring(...L[k-1]),b=ring(...L[k]);for(const i of I)strip(a[i+1],a[i],b[i],b[i+1])}};
  m.set(M.WOOD,0x855637);lining([[.36,1.14,7.08],[.57,1.24,7.25],[1.18,1.24,7.25]],[1,2,3,4,5]);
  m.set(M.SMOOTH,milk);lining([[1.18,1.24,7.25],[2.47,1.24,7.115]],[2,4]);lining([[2.47,1.24,7.115],[2.85,1.24,7.115],[2.99,1.14,7.055]],[1,2,3,4,5]);
  // Пол и потолок в торце срезаны так же
  m.set(M.SMOOTH,0x403d39);strip([6.93,.36,1.09],[7.1,.36,.8],[7.1,.36,-.8],[6.93,.36,-1.09]);
  m.set(M.EMIT,0x6a665c,.41);strip([6.95,2.988,-.98],[7.06,2.988,-.76],[7.06,2.988,.76],[6.95,2.988,.98]);
  // Створки дверей только на правом борту. Слева сохранены широкие окна.
  const edges=s>0?[-6.68,-5.38,-4.04,-2.68,-1.22,.14,1.48,2.82,4.15,5.43,6.68]:[-6.68,-5.43,-4.15,-2.82,-1.48,-.14,1.22,2.68,4.04,5.38,6.68];
  for(const [i,x] of edges.entries()){
   paint(milk);box(x-.05,1.2,1.214,x+.05,2.56,1.278,'xXzZ');
   metal(rubber);for(const a of [x-.066,x+.05])box(a,1.21,1.259,a+.016,2.51,1.284,'xXzZ');
   if(!i)continue;
   const l=edges[i-1]+.045,h=x-.045;
   if(s>0&&[1,5,9].includes(i)){
    metal(0x202426);box(l,.335,1.26,h,1.27,1.283);
    for(const a of [l,(l+h)/2]){
     const b=a+(h-l)/2;
     paint(milk);box(a+.014,.425,1.281,b-.014,1.251,1.294,'Z');box(a+.014,2.375,1.263,b-.014,2.5,1.294,'Z');
     for(const u of [a,b-.062])box(u,1.24,1.235,u+.062,2.45,1.291,'xXzZ');
     metal(rubber);box(a-.015,.37,1.284,a+.015,2.484,1.3,'xXzZ')
    }
    metal(steel);box(l,.318,1.25,h,.377,1.303)
   }else{
    metal(0x48504f);box(l,2.088,1.244,h,2.13,1.281,'zZY');
    metal(0x8b8e86);box(l,2.102,1.279,h,2.12,1.287,'Z')
   }
  }
  // Тележка. Реборда колеса идёт по рельсу, снаружи видна букса. Верх колеса закрыт бортом, а в салоне его быть не должно: строим нижнюю половину.
  metal(0x25282a);box(2.86,.215,-1,5.09,.32,1);
  for(const x of [3.18,4.79])for(const d of [-1,1]){
   m.push().T(x,.357,d*.788).RX(d*pi/2);const a0=d>0?0:pi;
   metal(0x3c4041);m.lathe([[.34,-.085],[.34,.085],[.275,.085],[.245,.04],[0,.04]],9,a0,a0+pi);
   metal(0x888783);m.lathe([[.355,-.073],[.355,.067],[.34,.087]],9,a0,a0+pi);
   m.pop();metal(0x46494a);box(x-.119,.231,d*.99-.082,x+.119,.32,d*.99+.082,'xXy'+(d>0?'Z':'z'))
  }
  m.set(M.WOOD,0x946444);box(-6.71,.357,1.196,6.71,1.213,1.224,'zY');
  m.set(M.CHROME,0xb1b5b1);box(-6.71,1.19,1.163,6.71,1.244,1.27,'zY');
  m.set(M.SMOOTH,0xdcd5be);box(-6.71,2.449,1.18,6.71,2.923,1.24,'zy');
  m.quad([6.71,2.881,1.182],[-13.42,0,0],[0,.116,-.26],18);
  metal(0x404547);box(-6.66,.336,1.195,6.66,.37,1.23);
  box(-2.9,3.1,-.61,-.77,3.285,.61);
  metal(0x7b7972);for(let i=0;i<6;i++)box(-2.81+i*.316,3.15,-.63,-2.66+i*.316,3.206,.63,'zZ');
  m.pop()
 }
 // Салон, существующие места пассажиров, верхние поручни и светильники.
 m.set(M.SMOOTH,0x403d39);box(-6.93,.323,-1.165,6.93,.36,1.165);
 // Потолок светлый и сам чуть светится: на него попадает свет плафонов
 m.set(M.EMIT,0x6a665c,.41);strip([-6.95,2.988,-.98],[6.95,2.988,-.98],[6.95,2.988,.98],[-6.95,2.988,.98]);
 for(const d of [-1,1]){
  m.set(M.EMIT,0xffecd2,.61);for(let x=-6.64;x<6;x+=1.7)box(x,2.906,d*.6-.068,x+1.18,2.952,d*.6+.068,'yzZ');
  m.set(M.CHROME,0xb2b1a5);tube([[-6.65,2.02,d*.55],[6.38,2.02,d*.55]],.018);
  for(const x of [-5.35,-1.215,4.1])tube([[x,.36,d*.55],[x,2.92,d*.55]],.018);
  for(let i=0;i<14;i++){
   const x=-6.1+i*.85,z=d*.855;
   if(d>0&&(i===0||i===7||i===13))continue;
   metal(0x494c49);box(x+.02,.35,z-.05,x+.11,.765,z+.05,'xX'+(d>0?'z':'Z'));
   m.set(M.LEATHER,0x784030);box(x,.75,z-.22,x+.42,.85,z+.22,'xXYzZ');
   m.push().T(x,.8,z).RZ(.108);box(-.03,0,-.22,.057,.54,.22,'xXYzZ');m.pop()
  }
 }
 // За лобовым стеклом — пульт и место водителя слева от прохода.
 metal(0x343a39);box(6.65,.78,-1.08,7.055,1.365,.08,'xYzZ');
 box(6.66,1.36,-.75,6.96,1.435,-.24,'xYzZ');
 metal(0x494440);box(5.72,.38,-1.22,5.789,1.27,.11,'xXYZ');
 for(const z of [-1.12,.08])box(5.75,1.24,z-.02,5.79,2.99,z+.02,'xXzZ');
 m.set(M.LEATHER,0x242a30);box(6.029,.73,-.76,6.145,1.43,-.3);
 m.push().T(6.27,0,-.53);
 m.set(M.LEATHER,0x2d3a49);m.lathe([[.145,.86],[.202,1.32],[.08,1.427]],8);
 for(const d of [-1,1])tube([[.05,1.32,.16*d],[.2,1.15,.22*d],[.415,1.32,.168*d]],.053);
 m.set(M.SMOOTH,0x89664e);m.lathe([[.06,1.4],[.104,1.52],[.105,1.618]],8);
 m.set(M.LEATHER,0x352a23);m.lathe([[.11,1.594],[.104,1.673],[0,1.71]],8);m.pop();
 // Пантограф с двумя парами рычагов и контактной лыжей.
 metal(0x363d3d);box(2.49,3.099,-.63,3.23,3.25,.63);
 for(const d of [-1,1])for(const s of [-1,1])tube([[2.86+s*.242,3.219,d*.51],[2.86+s*1.177,4.45,d*.452],[2.86,5.74,d*.269]],.037);
 tube([[2.86,5.66,-.82],[2.86,5.806,-.625],[2.86,5.806,.625],[2.86,5.66,.82]],.029)
}
