// Праздник, улицы: Некрасова, Литейный, сквер у Маяковского, дворы. Договор — в начале ny.js и в ny_kit.js
// Литейный и Некрасова в 2018-м украшали скромно: тёплые нити поперёк улицы, бахрома по витринам, снежинки на столбах. Так и здесь.
import {lica} from './facades.js';import {tree} from './city.js';import {B,CARS,YARD,YARD2} from './street.js';import {FZ,SW} from './city.js';import {LX} from './venues.js';
import {U0,V0,STOLB,skvY,DER,lipa} from './skver.js';import {mayakGrid} from './mayak.js';import {make} from './cars.js';import {rng,lerp} from './mesh.js';
const {PI,sin,cos,min,max,abs,hypot,round,floor}=Math,TP=PI*2;
const D=lica(B).filter(b=>!b.M),dom=(x,s)=>D.find(b=>b.side===s&&x>=b.x0&&x<=b.x1);
const Zf=(s,out)=>s==='N'?-FZ+out:FZ-out;// линия дома: out — на сколько вперёд от стены
// трамвайная развязка — без снежных валов: перекрёстки, подворотни, двери, люди на поребрике
const DYRY={N:[[-11.6,13],[279,307.5],[27,31],[61.6,65.6],[100.6,105.8],[134.3,138.3],[208,212],[260,264],[328,332],[82.4,84.6],[92.6,94.6],[117,119.4],[44.4,46.6],[-17.4,-13]],S:[[-12.6,13],[279,307.5],[34,38],[71,75],[108,112],[139,148],[175,179],[187,191],[233.5,237.5],[328,332],[87,90],[-30,-18.6],[50,58]]};
// свободные куски между дырами
const kuski=(D,a,b)=>{const o=[];let x=a;for(const q of[...D].sort((p,r)=>p[0]-r[0])){if(q[0]>x)o.push([x,min(b,q[0])]);x=max(x,q[1]);if(x>=b)return o}o.push([x,b]);return o};
function valy(m,K,D,a,b,f){for(const[p,q]of kuski(D,a,b)){let x=p+.3;while(q-x>1.6){const L=min(q-x-.3,3.5+K.shum(x*.7,3)*5);f(x,x+L);x+=L+.7+K.shum(x,9)*1.3}}}
// ветки: записываем, как их рисует город, — по ним пойдут снег и огоньки
function vetki(i){const T=[],h=DER[i][2],r=new Proxy({},{get:(o,k)=>k==='tube'?(P,f)=>{T.push([P,f]);return r}:()=>r});h>8?lipa(r,rng(500+i),h):tree(r,rng(500+i),0,0,h);return T}
// снег поверх готовой сетки: вершины, что смотрят вверх, поднимаем и сглаживаем; P,Nn — точки и нормали, I — треугольники
function shuba(m,K,P,Nn,I,h,lo=.55,hi=.85,ok){const n=P.length/3,V=new Int32Array(n).fill(-1),T=i=>{if(ok&&!ok(P[i*3],P[i*3+1],P[i*3+2]))return 0;const t=min(1,max(0,(Nn[i*3+1]-lo)/(hi-lo)));return t*t*(3-2*t)};m.set(K.N.SNOW,0xeef2f8);
 const v=i=>{if(V[i]>=0)return V[i];const x=P[i*3],y=P[i*3+1],z=P[i*3+2],k=T(i),e=k?h*k*(.7+.6*K.shum(x*5+3,z*5+y*2)):-.012;V[i]=m.n;m.v(x+Nn[i*3]*e*.35,y+e,z+Nn[i*3+2]*e*.35,Nn[i*3]*.6,Nn[i*3+1],Nn[i*3+2]*.6,x,z);return V[i]};
 for(let i=0;i<I.length;i+=3)if(max(T(I[i]),T(I[i+1]),T(I[i+2]))>.02)m.tri(v(I[i]),v(I[i+1]),v(I[i+2]))}
const KUZ={};const kuzov=t=>KUZ[t]??=(()=>{const b=make(t).body,P=[],N=[],o=[];for(const v of b.v){P.push(...v.p);N.push(...v.n)}for(let i=0;i<b.i.length;i+=3){const q=b.v[b.i[i]];if(q.p[1]>.78&&q.m!==29)o.push(b.i[i],b.i[i+1],b.i[i+2])}
 // в салоне снега нет: оставляем только грани, над которыми пусто
 const T=[];for(let i=0;i<b.i.length;i+=3){const g=[0,1,2].map(k=>b.v[b.i[i+k]].p);if(max(g[0][1],g[1][1],g[2][1])>.8)T.push(g)}const pod=(x,y,z)=>T.some(([a,c,d])=>{if(max(a[1],c[1],d[1])<y+.05||x<min(a[0],c[0],d[0])||x>max(a[0],c[0],d[0])||z<min(a[2],c[2],d[2])||z>max(a[2],c[2],d[2]))return false;const w=(c[0]-a[0])*(d[2]-a[2])-(d[0]-a[0])*(c[2]-a[2]);if(abs(w)<1e-7)return false;const u=((x-a[0])*(d[2]-a[2])-(d[0]-a[0])*(z-a[2]))/w,v=((c[0]-a[0])*(z-a[2])-(x-a[0])*(c[2]-a[2]))/w;return u>=0&&v>=0&&u+v<=1&&a[1]+u*(c[1]-a[1])+v*(d[1]-a[1])>y+.05});
 const I=[];for(let i=0;i<o.length;i+=3){if(max(N[o[i]*3+1],N[o[i+1]*3+1],N[o[i+2]*3+1])<.5)continue;const c=k=>(P[o[i]*3+k]+P[o[i+1]*3+k]+P[o[i+2]*3+k])/3;if(!pod(c(0),c(1),c(2)))I.push(o[i],o[i+1],o[i+2])}return{P,N,I}})();
function mashiny(m,K,a,b,nm){K.begin(m,nm,{snow:1});for(const[x,z,t,d]of CARS){if(!t||x<a||x>=b||K.shum(x*3.1,z)<(K.mob?.45:.22))continue;const q=kuzov(t);m.push().T(x,0,z).RY(d);shuba(m,K,q.P,q.N,q.I,.075+.05*K.shum(x,7));m.pop()}}
// ── надписи штрихами, для лент и табличек ──
const BU={О:[[0,.15,0,.85],[0,.85,.25,1],[.25,1,.75,1],[.75,1,1,.85],[1,.85,1,.15],[1,.15,.75,0],[.75,0,.25,0],[.25,0,0,.15]],С:[[1,.82,.75,1],[.75,1,.25,1],[.25,1,0,.85],[0,.85,0,.15],[0,.15,.25,0],[.25,0,.75,0],[.75,0,1,.18]],Т:[[0,1,1,1],[.5,1,.5,0]],Р:[[0,0,0,1],[0,1,.75,1],[.75,1,1,.88],[1,.88,1,.62],[1,.62,.75,.5],[.75,.5,0,.5]],Ж:[[.5,0,.5,1],[0,0,1,1],[0,1,1,0]],Н:[[0,0,0,1],[1,0,1,1],[0,.5,1,.5]],У:[[0,1,.5,.42],[1,1,.35,0]],Л:[[0,0,.4,1],[.4,1,1,1],[1,1,1,0]],Ь:[[0,1,0,0],[0,0,.8,0],[.8,0,1,.15],[1,.15,1,.4],[1,.4,.8,.52],[.8,.52,0,.52]],К:[[0,0,0,1],[0,.45,1,1],[.25,.6,1,0]],И:[[0,1,0,0],[0,0,1,1],[1,1,1,0]]};
function napis(m,t,x,y,h,z=0,w=h*.62,k=.17){const g=w*.42;for(const c of t){if(BU[c])for(const[a,b,d,e]of BU[c]){const X0=x+a*w,Y0=y+b*h,X1=x+d*w,Y1=y+e*h,L=hypot(X1-X0,Y1-Y0)||1,nx=-(Y1-Y0)/L*h*k/2,ny=(X1-X0)/L*h*k/2,s=m.n;for(const[p,q]of[[X0-nx,Y0-ny],[X1-nx,Y1-ny],[X1+nx,Y1+ny],[X0+nx,Y0+ny]])m.v(p,q,z,0,0,1,0,0);m.tri(s,s+1,s+2);m.tri(s,s+2,s+3)}x+=w+g}return x}
// ёлочка в ведре у двери
const uDveri=(m,K,x,z,h,o={})=>{K.elka(m,x,SW,z,h,{pot:'vedro',c:K.TEPLO,seed:round(abs(x)*7)%97,toys:.8,l:.9,...o});K.solid(x,z,h*.26)};
// бутылка, воткнутая в сугроб
const butyl=(m,K,x,y,z,t=.2)=>{const M=K.M;m.push().T(x,y,z).RZ(t).RX(t*.6);m.set(M.GLOSS,0x16301c,.7);m.lathe([[.044,0],[.045,.17],[.034,.215],[.016,.26]],12);m.set(M.GOLD,0xcaa24a);m.lathe([[.0165,.245],[.0165,.305],[.0,.308]],10);m.pop()};
const korki=(m,K,x,y,z,n,R,r=.4)=>{const M=K.M;for(let i=0;i<n;i++){m.push().T(x+(R()-.5)*r*2,y+.004,z+(R()-.5)*r).RY(R()*6).RZ((R()-.5)*.5);m.set(M.SMOOTH,i%3?0xe87817:0xf0b48a);const a=R()*2;m.lathe([[.006,.001],[.020,.004],[.030,.013],[.034,.026]],9,a,a+1.6+R()*1.6);m.pop()}};
// нить поперёк улицы
const poperek=(m,K,x,o={})=>{const a=o.y??8.5,s=o.sag??1,z0=o.z0??-FZ+.05,z1=o.z1??FZ-.05,n=22,P=[];for(let i=0;i<=n;i++){const t=i/n;P.push([x,a-s*4*t*(1-t),lerp(z0,z1,t)])}return P};
function zanaves(m,K,x,o={}){const P=poperek(m,K,x,o),M=K.M,R=rng(round(abs(x)*10));K.garland(m,P,{sag:0,step:.34,r:.017,l:.85,le:7.5,R:9,b:K.RITM.volna});const st=K.mob?1.3:.62;let L=0;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],d=hypot(b[1]-a[1],b[2]-a[2]);for(L+=d;L>=st;L-=st){const t=1-L/d,q=[x,lerp(a[1],b[1],max(0,t)),lerp(a[2],b[2],max(0,t))],h=[.34,.72,1.05,.72,.5][floor(R()*5)];m.set(M.WIRE,0x14171b,.003/.05);m.tube([q,[x,q[1]-h,q[2]]],.004,3);const k=max(2,round(h/(K.mob?.30:.17)));for(let j=1;j<=k;j++)K.lampa(m,x,q[1]-h*j/k,q[2],{r:.013,g:.115,ph:K.RITM.kapel+((j/k*.4+R())%1)*.99,i:4})}}}
function snezhinki(m,K,x,o={}){const P=poperek(m,K,x,o);K.garland(m,P,{sag:0,step:.36,r:.016,l:.55,le:8,R:8});const Z=o.sn??[-5.2,0,5.2],a=o.y??8.5,s=o.sag??1,z0=o.z0??-FZ+.05,z1=o.z1??FZ-.05;for(const[i,z]of Z.entries()){const t=(z-z0)/(z1-z0),y=a-s*4*t*(1-t),r=i===1?.78:.6;m.set(K.M.WIRE,0x14171b,.003/.05);m.tube([[x,y,z],[x,y-.22,z]],.004,3);K.snezhinka(m,x,y-.22-r,z,r,{ry:PI/2,l:.8,ph:i*.33,step:.085,rm:.012})}}
// обмотка ствола
function stvol(m,K,x,y0,z,y1,r0,r1,o={}){const P=[],n=K.mob?5:9,k=n*14;for(let i=0;i<=k;i++){const t=i/k,a=t*n*TP,r=lerp(r0,r1,t);P.push([x+cos(a)*r,lerp(y0,y1,t),z+sin(a)*r])}K.garland(m,P,{sag:0,step:K.mob?.3:.15,r:.010,g:.085,l:0,b:K.RITM.volna,wl:9,wire:0x20281f,...o});K.svet(m,x,lerp(y0,y1,.55),z+.5,0xffc070,.75,5.5)}
const nitka=(m,K,a,b,o={})=>K.garland(m,[a,b],{sag:o.sag??hypot(b[0]-a[0],b[2]-a[2])*.06,step:.42,r:.016,l:.5,le:6,...o});

// ─────────────── Некрасова ───────────────
function nekrasova(m,K){const {M,V}=K,R=rng(311);
 [18.25,42.75,67.25,91.75,116.25,165.25,189.75,214.25,238.75,263.25,312.25,336.75,-79.75].forEach((x,i)=>{K.begin(m,'поперёк '+x);i%2?snezhinki(m,K,x):zanaves(m,K,x)});
 // нити по карнизам первых этажей; у кого нет нити — бахрома над витринами
 const NIT={'дом 20':K.TEPLO,'дом 22':K.SOVOK,'дом 26':K.TEPLO,'дом 28':K.TEPLO,'дом 32':K.SINE,'дом 36':K.TEPLO,'дом 15':K.TEPLO,'дом 17':K.TEPLO,'дом 21':K.TEPLO,'дом 25':K.SOVOK,'дом 38':K.TEPLO};
 for(const b of D){const gh=b.st.gh,c=NIT[b.name],w=b.x1-b.x0;if(!(b.x1>-60&&b.x0<320))continue;if(c){const n=round(w/2.8),z=Zf(b.side,.30);for(let k=0;k<n;k+=7){K.begin(m,'карниз '+b.name+k);const P=[];for(let i=k;i<=min(n,k+7);i++)P.push([lerp(b.x0+.2,b.x1-.2,i/n),gh-.06,z]);K.garland(m,P,{sag:.30,step:.30,r:.014,c,l:.42,le:6.5,R:5.5,wl:8,ph:k*.13})}}
  else for(const u of b.units??[])if(u.t==='shop'){K.begin(m,'бахрома '+b.name+u.x0);const z=Zf(b.side,.29);K.bahroma(m,[u.x0+.1,gh-.38,z],[u.x1-.1,gh-.38,z],{len:.62,seed:round(u.x0),l:.5,c:round(u.x0)%3?K.TEPLO:K.SINE,b:round(u.x0)%2?K.RITM.kapel:K.RITM.sami})}}
 // ёлочки у дверей
 K.begin(m,'ёлочки у дверей');const hr=V.hroniki,rd=V.redrum,pa=V.par;for(const s of[-1,1]){uDveri(m,K,hr.x0+hr.door.x+s*1.13,-FZ+.52,1.32,{c:s<0?K.TEPLO:K.SOVOK});uDveri(m,K,pa.x0+pa.door.x+s*1.25,-FZ+.50,1.15,{c:K.SOVOK})}uDveri(m,K,rd.x0+rd.door.x-1.15,-FZ+.52,1.4,{tc:[0xc4261c,0xd9a62e]});uDveri(m,K,-13.6,-FZ+.6,1.25);
 K.wreath(m,V.f451.x0+5.45,2.05,-FZ+.10,.26,{lights:1});
 // мандариновые корки у парадной, бутылка в сугробе
 K.begin(m,'корки');korki(m,K,pa.x0+pa.door.x+.5,SW+.02,-FZ+1.15,7,R,.42);K.begin(m,'сугроб с бутылкой',{snow:1});K.sugrob(m,90.3,SW,-7.95,1.7,.72,.34,{seed:5});butyl(m,K,90.1,SW+.17,-7.95,.24);butyl(m,K,90.42,SW+.14,-7.88,-.3)}
function nekrasovaSneg(m,K){const {M}=K,R=rng(77);
 // отвалы вдоль поребриков, с прочищенными проходами
 for(const s of['N','S'])valy(m,K,DYRY[s],-60,330,(x,q)=>{K.begin(m,'вал '+s+floor(x/30),{snow:1});const z=s==='N'?-7.9:7.9,P=[];for(let i=0;i<=5;i++)P.push([lerp(x,q,i/5),SW,z+(R()-.5)*.12]);K.val(m,P,.62+R()*.18,.20+R()*.16,{seed:round(x)})});
 // сосульки под карнизом первого этажа и наледь под трубами
 for(const b of D){if(!(b.x1>-60&&b.x0<320))continue;const gh=b.st.gh,z=Zf(b.side,.13);K.begin(m,'сосульки '+b.name,{snow:1});for(let x=b.x0+1.2;x<b.x1-2;x+=5+R()*7){const L=1+R()*2.4;K.sosulki(m,[x,gh-.35,z],[min(b.x1-.3,x+L),gh-.35,z],{L:.30+R()*.18,seed:round(x*3),gap:.11})}
  for(const x of[b.x0+.32,...(b.x1-b.x0>21?[b.x1-.32]:[])]){m.set(K.N.ICE,0xcfe2ee);m.push().T(x,SW,Zf(b.side,.46));m.lathe([[.24,0],[.15,.022],[.07,.05],[.03,.12],[.0,.19]],9);m.pop();K.sosulki(m,[x-.05,.52,Zf(b.side,.36)],[x+.05,.52,Zf(b.side,.38)],{n:3,L:.16,seed:round(x)})}}
 // большая куча у площадки, в куче лопата
 K.begin(m,'куча',{snow:1});K.sugrob(m,132.4,SW,9.7,3.2,1.9,1.15,{seed:9});K.sugrob(m,134.1,SW,9.4,1.6,1.3,.6,{seed:4});K.solid(132.4,9.7,1.15);K.solid(134.1,9.5,.5);m.push().T(133.2,SW+.62,9.1).RX(.30).RZ(-.16);m.set(M.WOOD,0xa98457);m.tube([[0,0,0],[0,1.12,0]],.016,6);m.set(M.WOOD,0xc79a62);m.box(-.19,-.36,-.008,.19,.06,.008,'xXyYzZ',2);m.set(M.TIN,0xaeb4b6);m.box(-.195,-.37,-.011,.195,-.32,.011,'xXyYzZ',2);m.pop()}
// лента «осторожно, сосульки»
function lenta(m,K){const {M}=K,a=51.2,b=57.2,z0=FZ-.2,z1=FZ-2.05,Y=1.02;K.begin(m,'лента');const st=[[a,z0],[a,z1],[(a+b)/2,z1-.06],[b,z1],[b,z0]];for(const[x,z]of st){m.push().T(x,SW,z);m.set(M.SMOOTH,0x1d1f22);m.lathe([[.17,0],[.17,.05],[.03,.07],[.02,.09]],10);m.set(M.SMOOTH,0xd9572b);m.lathe([[.013,.08],[.013,1.06],[0,1.07]],7);m.pop();K.solid(x,z,.22)}for(const x of[52.6,54.2,55.8])K.solid(x,z1,.3);
 for(let i=0;i<st.length-1;i++){const[p,q]=[st[i],st[i+1]],L=hypot(q[0]-p[0],q[1]-p[1]);for(const h of[Y,.62]){m.push().T(p[0],SW+h,p[1]).RY(-Math.atan2(q[1]-p[1],q[0]-p[0]));const n=10;for(const s of[1,-1]){const o=m.n;m.set(M.SMOOTH,0xf2c414);for(let j=0;j<=n;j++){const t=j/n,y=-.05*4*t*(1-t),w=.018*sin(t*9+i*2+h*3);m.v(L*t,y-.035,w,0,0,s,t,0);m.v(L*t,y+.035,w,0,0,s,t,1)}for(let j=0;j<n;j++){const k=o+j*2;s>0?(m.tri(k,k+2,k+3),m.tri(k,k+3,k+1)):(m.tri(k,k+3,k+2),m.tri(k,k+1,k+3))}}
   m.set(M.SMOOTH,0x141414);if(h===Y&&L>1.5)for(const s of[1,-1]){m.push();if(s<0)m.T(L,0,0).RY(PI);for(let x=L>2?.35:.17;x<L-1.45;x+=1.75){const t=(s>0?x+.7:L-x-.7)/L;napis(m,'ОСТОРОЖНО СОСУЛЬКИ',x,-.05*4*t*(1-t)-.021,.042,.024,.030,.2)}m.pop()}m.pop()}}
 // табличка от дворника
 m.push().T((a+b)/2+.02,SW+.72,z1-.085).RY(PI);m.set(M.SMOOTH,0xe9e6dc);m.rbox(-.30,-.21,-.006,.30,.21,.006,.004,2);m.set(M.SMOOTH,0xb3201c);napis(m,'ОСТОРОЖНО',-.255,.045,.082,.008,.040,.18);napis(m,'СОСУЛЬКИ',-.225,-.10,.082,.008,.040,.18);m.pop();
 K.begin(m,'лента лёд',{snow:1});K.sosulki(m,[a+.6,4.12,FZ-.13],[b-.5,4.12,FZ-.13],{L:.62,gap:.10,seed:8});const R=rng(5);m.set(K.N.ICE,0xcfe2ee);for(let i=0;i<22;i++){m.push().T(a+.6+R()*5,SW+.02,FZ-.35-R()*1.2).RY(R()*6).RZ(1.3+R()*.5);m.lathe([[.0,-.05-R()*.05],[.016,0],[.010,.05],[0,.09+R()*.05]].reverse(),5);m.pop()}}

// ─────────────── сквер у Маяковского ───────────────
const OGNI=[0,1,2,6,7,9];// липы у плит и у входа — в огнях
const W=(u,v)=>[U0+u,V0+v],EL=W(-14.6,1.5);
function skver(m,K){const {M}=K,[ex,ez]=EL,ey=skvY(ex,ez);K.begin(m,'ёлка в сквере');K.elka(m,ex,ey,ez,8.4,{seed:12,toys:1,lights:1.25,b:K.RITM.volna,ry:PI/2-.35,l:5.2,tr:.10});K.solid(ex,ez,1.75);
 // шатёр из нитей: от макушки к старым липам
 const top=[ex,ey+8.15,ez];[[-10.5,-5.8,5.0],[-15.2,-5.8,4.7],[-25,-5.7,4.4],[-34.8,5.6,3.7],[-31.6,14.4,5.0],[-14.5,8.3,4.9],[-8.9,8.3,4.8],[-3.1,-5.9,4.7]].forEach(([u,v,y],i)=>{K.begin(m,'шатёр '+(i>>1));const[x,z]=W(u,v);nitka(m,K,top,[x,y,z],{step:.46,r:.017,g:.17,sag:.9,l:.42,le:7,R:7,ph:i*.13,wl:7})});
 DER.forEach(([u,v,h],i)=>{const T=vetki(i),sv=OGNI.includes(i),R=rng(900+i),ox=U0+u,oy=SW+.05,oz=V0+v,po=(P,t)=>{const q=min(P.length-1.001,t*(P.length-1)),k=floor(q),e=q-k;return[0,1,2].map(j=>lerp(P[k][j],P[k+1][j],e))};
  if(sv){K.begin(m,'огни на липе '+i);{const[P,f]=T[0],n=K.mob?5:9,Q=[],k=n*14;for(let j=0;j<=k;j++){const t=.30+.52*j/k,p=po(P,t),r=f(t)+.012,a=j/14*TP;Q.push([ox+p[0]+cos(a)*r,oy+p[1],oz+p[2]+sin(a)*r])}K.garland(m,Q,{sag:0,step:K.mob?.3:.15,r:.010,g:.085,l:0,b:K.RITM.volna,wl:9,wire:0x20281f});K.svet(m,ox,1.5,oz+.55,0xffc070,.75,5.5)}
   for(const[P,f]of T){if(P.length!==4)continue;const Q=[];for(let k=0;k<=16;k++){const t=.10+.88*k/16,p=po(P,t),r=f(t)+.014,a=k*1.9;Q.push([ox+p[0]+cos(a)*r,oy+p[1]+sin(a)*r*.5,oz+p[2]+sin(a)*r])}K.garland(m,Q,{sag:0,step:K.mob?.5:.22,r:.012,g:.11,l:.12,le:3,R:4,b:K.RITM.sami,ph:R(),wire:0x20281f})}}
  K.begin(m,'снег на ветках '+(i>>1),{snow:1});m.set(K.N.SNOW,0xe4e9f1);for(const[P,f]of T.slice(1))m.tube(P.map((p,j)=>[ox+p[0],oy+p[1]+f(j/(P.length-1))*.55,oz+p[2]]),t=>f(t)*.92,P.length===4?6:4)});
 nitka(m,K,[...W(-3.1,0).slice(0,1),4.7,W(0,-5.9)[1]],[W(-5.8,0)[0],4.7,W(0,8.3)[1]],{sag:.7,l:.4});
 // снеговик в жёлтом: знает, перед кем стоит
 K.begin(m,'снеговик',{snow:1});{const[x,z]=W(-5.3,3.9);K.snegovik(m,x,skvY(x,z),z,1.45,{ry:1.05,sh:0xe6b31e,hat:'vedro',seed:4});K.solid(x,z,.42)}
 // снег: газоны, пни у плит, скамейки, памятник
 K.begin(m,'сквер снег',{snow:1});const G=[[-18.5,-7.45,-2.85,-4.85],[-36.1,-7.45,-25,19.9],[-17.1,7.0,-4.2,9.75],[-19.5,10.7,-15.1,15.5]];G.forEach(([a,b,c,d],i)=>K.shapka(m,U0+a,SW+.13,V0+b,U0+c,V0+d,.16,{seed:i+2,ov:.0}));
 for(const[u,v]of[[2.4,-3.5],[2.9,-1],[2.3,5.4],[1.6,8.0],[-.6,8.05]]){const[x,z]=W(u,v);K.sugrob(m,x,SW+.14+.255,z,.40,.40,.10,{seed:u*9})}
 for(const[u,v,w]of[[-23.9,-6.9,2.2],[-24.4,3,1.6],[-24.3,6.2,1.3],[-7.9,6.1,1.4],[-19.2,-3.9,1.5]]){const[x,z]=W(u,v);K.sugrob(m,x,skvY(x,z),z,w,w*.7,w*.24,{seed:w*7,ry:u})}
 const LV=(u,v,ry,L,n,s)=>{const[x,z]=W(u,v);m.push().T(x,SW+.09,z).RY(ry);for(let i=0;i<n;i++){const a=s*(i*L+.26),b=s*((i+1)*L-.26);K.shapka(m,min(a,b),.425,-.24,max(a,b),.24,.075,{seed:i+u})}m.pop()};LV(-4.7,-3.95,0,6.1,1,-1);LV(-23.15,-3.1,PI/2+.09,5.35,2,-1);
 const Q=[...K.lerpPath([W(3,-2),W(-6,-.5),W(-10,-1.6),W(-13,-2.1)])];K.sledy(m,Q,SW+.10,{seed:3});K.sledy(m,[W(-5.4,2.6),W(-9.6,3.2),W(-11.5,4.6)],SW+.10,{seed:8});
 K.begin(m,'снег на памятнике',{snow:1});{const g=mayakGrid(3),y=SW+.14+STOLB.h;m.push().T(U0,y,V0).RY(PI/2);for(const q of g)shuba(m,K,q.P.subarray?q.P.subarray(0,q.n*3):q.P.slice(0,q.n*3),q.N,q.I,.045,.50,.86,(x,y)=>y>1.62||y<.70);m.pop()}}

// ─────────────── дворы ───────────────
function kolodec(m,K){const {M}=K,Y=YARD,R=rng(44);K.begin(m,'двор: ёлка');K.elka(m,100.4,SW,-32.4,3.5,{seed:21,lights:1.4,c:K.SOVOK,toys:1,mish:1,b:K.RITM.sami,l:7});K.solid(100.4,-32.4,.75);
 K.begin(m,'двор: нити');const P=[[Y.x0+.05,6.1,Y.z1-1.6],[Y.x1-.05,6.6,Y.z1-3.6],[Y.x0+.05,6.2,Y.z1-6.4],[Y.x1-.05,6.5,Y.z1-9.4],[Y.x0+.05,6.1,Y.z1-12.4]];for(let i=0;i<4;i++)nitka(m,K,P[i],P[i+1],{c:i%2?K.TEPLO:K.SOVOK,sag:.85,step:.40,r:.018,g:.18,b:i%2?K.RITM.volna:K.RITM.sami,l:.75,le:5,R:8,ph:i*.2});
 // авоська с мандаринами за форточкой: холодильник занят
 K.begin(m,'авоська');{const x=Y.x1-.16,y=4.55,z=Y.z0+5.1;m.set(M.WIRE,0xc9c2b0,.05);m.tube([[x,y+.75,z],[x-.02,y+.34,z]],.003,3);for(let i=0;i<9;i++){const a=i*TP/9;m.tube([[x,y+.36,z],[x+cos(a)*.10,y+.16,z+sin(a)*.10],[x+cos(a+.5)*.12,y,z+sin(a+.5)*.12],[x+cos(a+1)*.05,y-.13,z+sin(a+1)*.05]],.0025,3)}for(let i=0;i<13;i++){const a=i*2.4,r=i<5?.055:.07*(i%2?.4:1);m.set(M.SMOOTH,i%4?0xe87817:0xf09a2a);m.sphere(x+cos(a)*r,y-.09+floor(i/5)*.062,z+sin(a)*r,.034,7,.030)}}
 K.begin(m,'двор: снег',{snow:1});for(const[x,z,w,h]of[[97.7,-26.0,2.0,.62],[109.0,-37.6,1.9,.55],[109.1,-25.9,1.6,.42],[101.6,-38.1,1.6,.35],[107.9,-31.0,1.2,.22]])K.sugrob(m,x,SW,z,w,w*.8,h,{seed:x});K.snegovik(m,107.4,SW,-35.3,1.3,{ry:-.45,sh:0x2d5aa0,hat:'ushanka',seed:7});K.solid(107.4,-35.3,.4);K.shapka(m,97.95,1.42,-38.25,99.75,-37.05,.12,{seed:3});m.push().T(105.6,SW,Y.z0+.9);K.shapka(m,-.78,.45,-.18,.78,.2,.08,{seed:6});m.pop();K.sosulki(m,[Y.x0+2.75,2.7,Y.z0+.98],[Y.x0+4.35,2.7,Y.z0+.98],{L:.3,seed:4});K.sledy(m,[[103.2,-25.5],[103.6,-29],[102.4,-33.2]],SW,{seed:2});K.sledy(m,[[103.6,-26],[105.4,-31],[106.7,-34.4]],SW,{seed:5})}
function vino(m,K){const {M}=K,Y=YARD2;K.begin(m,'двор на Восстания: нити');for(const[i,x]of[247.6,253.4,259.4].entries())nitka(m,K,[x,6.35,Y.z0+.05],[x+1.6,6.2,Y.z1-.7],{sag:.7,step:.34,r:.016,l:.7,le:4.5,R:7,ph:i*.3});K.bahroma(m,[Y.x1-10.4,6.62,Y.z1-.70],[Y.x1-.4,6.62,Y.z1-.70],{len:.7,l:.5,b:K.RITM.kapel});
 // ёлка, которую вынесли раньше срока
 K.begin(m,'вынесли');m.push().T(247.1,SW+.30,37.7).RY(.7).RZ(1.42);K.elka(m,0,0,0,1.75,{toys:.12,lights:0,star:0,pot:'krest',mish:2,seed:6,l:0,gus:.8});m.pop();K.solid(246.6,37.2,.5);K.shar(m,248.9,SW+.09,36.6,.045,0xc4261c,0);
 K.begin(m,'двор на Восстания: снег',{snow:1});for(const[x,z,w,h]of[[264.6,31.4,1.8,.5],[244.3,39.4,1.5,.42],[250.7,31.0,1.5,.34],[258.8,31.0,2.0,.45]])K.sugrob(m,x,SW,z,w,w*.7,h,{seed:x})}

// ─────────────── Литейный ───────────────
function liteyny(m,K){const {M,V}=K,X=LX,ZP=-FZ-.6;
 for(const[i,x]of[-139.5,-112.5,-85.5,-58.5,-31.5,22.5,49.5,76.5,103.5,130.5].entries()){K.begin(m,'перетяжка '+x);(i%2?snezhinki:zanaves)(m,K,X+x,{y:9.35,sag:1.15,z0:x>-55&&x<21?ZP:-FZ+.05,z1:FZ,sn:[-5.4,-.1,5.4]})}
 // снежинки на фонарных столбах
 const st=[...[-140,-116,-88,-60,-38,24.6,47,71,95,119,143].map(x=>[x,-8.35]),...[-128,-104,-80,-52,-28,18,44,80,104,128].map(x=>[x,8.35])];st.forEach(([x,z],i)=>{K.begin(m,'консоль '+i);const y=SW+4.62;m.set(M.METAL,0x17191a);m.tube([[X+x,SW+3.84,z],[X+x,y-.46,z]],.018,6);K.snezhinka(m,X+x,y,z,.46,{ry:PI/2,step:.075,rm:.012,l:.75,ph:i*.21,c:i%2?K.SINE:[0xffd9a0,0xfff0d8]})});
 // Новый Пассаж: нить по поясу, контур портала, две ёлки у входа
 const bays=[-52.5,-44.1,-35.7,-27.3,-18.9,-10.5,5.5,13.9];for(const b of bays){K.begin(m,'витрина '+b);const z=ZP+.18;K.garland(m,[[X+b-.05,.86,z],[X+b-.05,5.02,z],[X+b+5.05,5.02,z],[X+b+5.05,.86,z]],{sag:0,step:.17,r:.012,g:.10,l:.7,le:7,R:6,wl:6,ph:b*.07});K.hvoya(m,[[X+b,5.02,z+.04],[X+b+2.5,5.02,z+.04],[X+b+5,5.02,z+.04]],{sag:.34,r:.13,toys:1,lights:1,l:.2,seed:abs(b)|0})}
 K.begin(m,'портал');{const z=ZP+.6+.10,P=[[X-3.42,.5,z],[X-3.42,10.4,z]];for(let i=1;i<18;i++){const a=PI-PI*i/18;P.push([X+cos(a)*3.42,10.4+sin(a)*3.42,z])}P.push([X+3.42,10.4,z],[X+3.42,.5,z]);K.garland(m,P,{sag:0,step:.15,r:.014,g:.12,l:.95,le:6.5,R:8,wl:7})}
 for(const[s,q]of[[-1,-7.5],[1,4.55]]){K.begin(m,'ёлка у «Подписных» '+s);K.elka(m,X+q,SW,ZP+1.55,3.3,{seed:30+s,lights:1.7,pot:'vedro',tc:[0xc4261c,0xd9a62e,0xe9e4da],l:2.2,b:K.RITM.sami});K.solid(X+q,ZP+1.55,.72)}K.wreath(m,X,5.02,ZP+.6-2.55,.42,{lights:1});
 // дубы больничного сада
 K.begin(m,'дубы');for(const[x,q,h]of[[-22.5,6,15],[-13,3.6,16.5],[-4,6.2,15],[5,3.5,16],[14,6,15],[22.5,3.6,15.5],[-31,3.6,16]])stvol(m,K,X+x+.05,.35,FZ+q,3.2,.52,.40,{step:.17});nitka(m,K,[X-13,4.6,FZ+3.8],[X+5,4.7,FZ+3.7],{sag:1,l:.4});nitka(m,K,[X+5,4.7,FZ+3.7],[X+22.5,4.6,FZ+3.8],{sag:1,l:.4});
 // дома напротив и рядом
 for(const[a,b,gh,s]of[[29,67,4.9,'N'],[74,106,4.7,'S'],[-92,-55.2,4.8,'N'],[106,140,4.6,'S'],[134,168,4.6,'N'],[-126,-92,4.5,'N']]){const n=round((b-a)/2.8);for(let k=0;k<n;k+=7){K.begin(m,'карниз Л '+a+k);const P=[];for(let i=k;i<=min(n,k+7);i++)P.push([X+lerp(a+.2,b-.2,i/n),gh-.02,Zf(s,.36)]);K.garland(m,P,{sag:.3,step:.32,r:.014,l:.4,le:7,R:5.5,wl:8})}}}
function liteynySneg(m,K){const X=LX,R=rng(91),GAP={N:[[63,69],[-25,-19],[-3.6,3.6]],S:[[63,69],[-25,-19],[-17.5,-4],[36,42],[58,76]]};
 for(const s of['N','S'])valy(m,K,GAP[s],-146,146,(x,q)=>{K.begin(m,'вал Л '+s+floor(x/30),{snow:1});const z=s==='N'?-7.72:7.86,P=[];for(let i=0;i<=5;i++)P.push([X+lerp(x,q,i/5),SW-.02,z+(R()-.5)*.1]);K.val(m,P,.5+R()*.2,.2+R()*.16,{seed:round(x)+400})});
 K.begin(m,'ограда в снегу',{snow:1});for(const[a,b]of[[-62,-20],[-20,31.5]])for(let x=a;x<b-1;x+=6)K.shapka(m,X+x,1.1,FZ+.30,X+min(b,x+6),FZ+.80,.10,{seed:x});for(let x=-58;x<30;x+=5+R()*5)K.sugrob(m,X+x,SW-.02,FZ+.05,2+R()*1.6,.8,.30+R()*.2,{seed:x});
 K.begin(m,'сад в снегу',{snow:1});for(let x=-60;x<34;x+=12)K.shapka(m,X+x,.05,FZ+1.1,X+min(35.5,x+12.1),FZ+12.8,.17,{seed:x+70,ov:0});
 K.begin(m,'остановка в снегу',{snow:1});for(const x of[-14.5,-9.2]){K.shapka(m,X+x-1.98,SW+2.47,9.75-.83,X+x+1.98,9.75+.83,.13,{seed:x});K.sosulki(m,[X+x-1.8,SW+2.36,9.75-.83],[X+x+1.8,SW+2.36,9.75-.83],{L:.26,gap:.16,seed:3+x})}}

export const parts=[{zone:'street',world:'m',build:nekrasova},{zone:'street',world:'m',build:nekrasovaSneg},{zone:'street',world:'m',build:lenta},{zone:'street',world:'m',build(m,K){for(let x=-100;x<290;x+=40)mashiny(m,K,x,x+40,'машины '+x)}},
 {zone:'street',world:'m',build:skver},{zone:'street',world:'m',build:kolodec},{zone:'street',world:'m',build:vino},
 {zone:'lit',world:'m',build:liteyny},{zone:'lit',world:'m',build:liteynySneg},{zone:'lit',world:'m',build(m,K){for(let x=LX-140;x<LX+140;x+=40)mashiny(m,K,x,x+40,'машины Л '+x)}}];
export const props={};

// ─────────────── люди и разговоры ───────────────
const SHAPKI=['ny:kolp0','ny:ushanka','ny:kolp1','ny:kolp2','ny:snegshapka','ny:roga'];
const TOST=['Ну, за город!','Чтобы все доехали!','За тех, кто ещё в пути!','С Новым годом!'];
const RAZ={
 ogon:[['Загадывайте скорее. Огонь догорит, и исполнять желание придётся вам.',[['Чтобы все вернулись','Маяковскому это каждый год загадывают. Молчит, но ни разу не отказал.'],['Чтобы снег не растаял','В Петербурге? Проще два солнца попросить.'],['Я в это не верю','Я тоже. Но ведь горит.']]]],
 kot:[['Кота не видели? Ушёл за шампанским.',[['Кот?','Он. Я говорю: «Только брют не бери». Обиделся.'],['Сидит у ёлки','Значит, взял. Видите, какой довольный.']]],'Гости придут в полночь, а я во дворе в тапках. Зато почти дома.'],
 vynesli:[['Тридцать первое, а ёлку уже вынесли. Кто-то встретил раньше всех.',[['Может, поссорились?','Помирятся, понесут обратно. Я подожду, помогу.'],['Заберите себе','У меня прошлогодняя стоит. Познакомить их, что ли.']]]],
 knigi:[['Всем купила книги. Себе четыре, остальным по открытке.',[['Правильно','Вот и продавец так посмотрел. С уважением.'],['Когда же читать?','Первого. Всё равно никто не проснётся.']]]],
 dvornik:['Обходите. Мы к этой сосульке с ноября привыкли, а она к вам ещё нет.',['Лом мой не видели? Поставил в снег, снег остался.',[['Поищите весной','Весной я найду грабли. Они там с осени.']]]]};
export function play(N){const Z=[];let gr=0;const toasts=[...TOST,'С наступающим!'];
 const u=(x,z,yaw,k,o={})=>{const n=N.add({x,z,yaw,k,zone:'street',...o});if(o.ogon)n.ogon=N.rnd()*30;Z.push(n);return n};
 return{on(){Z.length=0;const[ex,ez]=EL;
   u(ex+3.6,ez-1.9,2.5,'drink',{hold:'ny:t_beng4',ogon:1,hat:'ny:kolp0',say:RAZ.ogon});u(ex+4.3,ez-.7,-1.7,'drink',{hold:'ny:t_beng4',ogon:1,hat:'ny:snegshapka',f:1});u(ex+3.2,ez+2.6,-.6,'talk',{hat:'ny:ushanka'});u(ex+4.1,ez+3.3,-1.2,'drink',{hold:'ny:mand',f:1,hat:'ny:kolp2'});
   u(91.0,-9.0,1.9,'drink',{hold:'ny:t_beng4',ogon:1,hat:'ny:kolp1'});u(91.9,-8.7,-2.4,'talk',{hat:'ny:roga',f:1});u(91.7,-9.6,-.9,'drink',{hold:'ny:mand',hat:'ny:ushanka'});
   u(104.4,-33.2,-.9,'talk',{hat:'ny:kolp0',f:0,say:RAZ.kot});u(248.9,35.4,2.4,'talk',{f:0,hat:'ny:ushanka',say:RAZ.vynesli});u(58.3,9.3,-1.3,'smoke',{hold:'cig',f:0,hat:'ny:ushanka',say:RAZ.dvornik});
   u(LX+6.4,-9.6,-.5,'drink',{zone:'lit',hold:'ny:mand',f:1,hat:'ny:snegshapka',say:RAZ.knigi});u(LX-9.6,-9.3,.7,'drink',{zone:'lit',hold:'ny:t_beng4',ogon:1,hat:'ny:kolp0'});u(LX-10.4,-9.8,1.4,'talk',{zone:'lit',f:1,hat:'ny:kolp2'});
   let i=0;for(const n of N.G.npc)if(!n.ny&&n.out&&n.zone!=='br'&&!n.hat&&!n.vip&&!n.gh&&i++%2===0)N.hat(n,SHAPKI[(i*7>>1)%5])},
  off(){Z.length=0},
  polnoch(){toasts.length=TOST.length;let k=0;for(const n of N.G.npc)if(n.out&&N.near(n.x,n.z,22)&&k<5){const i=k;N.after(.3+i*.9,()=>N.say(n,i%2?'С Новым годом!':'Ура! С Новым годом!',3));k++}},
  frame(dt){const t=N.t;for(const n of Z)if(n.ogon!==undefined&&n.zone===N.zone){const i=floor((t+n.ogon)/3.2)%14;n.hold=i<10?'ny:t_beng'+i:'ny:t_beng9';if(i<10&&n.bones&&N.near(n.x,n.z,45)){const h=N.hand(n);if(h&&isFinite(h[0])){const y=h[1]+.13,m=N.mob?5:11;N.svet(h[0],y,h[2],[1.9,1.35,.75],4);N.spr(h[0],y,h[2],.10,[3,2.4,1.5]);for(let j=0;j<m;j++){const a=Math.random()*TP,e=Math.random()*2-1,r=.03+Math.random()*.17,q=Math.sqrt(1-e*e);N.spr(h[0]+cos(a)*q*r,y+e*r-r*r*.6,h[2]+sin(a)*q*r,.008,[2.6,1.8,.8])}}}}
   // прохожие поздравляют
   if(t>gr&&!N.G.tk){gr=t+7+Math.random()*9;const L=N.G.npc.filter(n=>n.out&&n.hat&&n.zone===N.zone&&N.near(n.x,n.z,4.2));if(L.length&&!N.inside)N.say(L[Math.random()*L.length|0],toasts[Math.random()*toasts.length|0],2.6)}},
  targets(){}}}
