// ─── Казанский сквер: от Невского до собора ───
// План — точная карта (ограда, дорожка, скамейки), кусты, фонтан и памятники — уличные панорамы и снимки с Гугл-карт, лето 2017–2022.
// Оси те же, что у собора (kazan.js): x вдоль Невского на восток, z на юг, к собору; метры. Гость видит сквер с тротуара и с крыши Дома Зингера, ближе 35 м не подходит
import {M,rng,hex,lerp} from './mesh.js';import {skulpt} from './isaac_stat.js';import SD,{SM} from './kazan_stat_data.js';import {SIREN} from './center_def.js';
const {PI,sin,cos,abs,max,min,hypot:hyp,atan2,floor,ceil,round,sqrt}=Math,polkovodec=skulpt(SD,SM);
import {FONT,KLUM,gl,PE,PW,DOR,LAV,URN} from './kazan_plan.js';
export {FONT,KLUM};
const FE=[[-58.85,-126.55],[-58.6,-118.5],[-55.5,-118.7],[-47.3,-118.2],[-41.7,-116.6],[-38.8,-115],[-35.8,-112.2],[-33.1,-108.6],[-30.6,-104.4],[-28.3,-98.6],[-26.2,-92.7],[-25.3,-86.2],[-24.4,-81.6],[-22.3,-73.7],[-18.2,-67.2],[-14.6,-63.3],[-10.4,-61],[-7.3,-60.1],[-2.5,-59.5],[.5,-59.4],[3.2,-59.7],[8.7,-61.7],[14.6,-65.6],[20.3,-72.3],[22.6,-78.7],[23.5,-83.7],[23.7,-88.5],[23.6,-96.3],[25,-103.1],[29,-108.9],[33.7,-114.4],[38.2,-117.7],[41.8,-119.6],[47.9,-120.9],[52.6,-122.3],[51.95,-132.45]];
// северная кромка газона, в метре перед оградой: от канала к Казанской улице
export const KROM=(([a,b],[c,d])=>{const l=hyp(c-a,d-b),n=[(d-b)/l,(a-c)/l].map(v=>-v);return[[a+n[0],b+n[1]],[c+n[0],d+n[1]]]})(FE[FE.length-1],FE[0]);
// плавная линия через точки



const seg=(x,z,a,b)=>{const u=b[0]-a[0],v=b[1]-a[1],t=max(0,min(1,((x-a[0])*u+(z-a[1])*v)/(u*u+v*v)));return hyp(x-a[0]-u*t,z-a[1]-v*t)},lin=(x,z,L)=>{let d=1e9;for(let i=1;i<L.length;i++)d=min(d,seg(x,z,L[i-1],L[i]));return d};
export const vnutri=(x,z)=>{let c=false;for(let i=0,j=FE.length-1;i<FE.length;j=i++){const[a,b]=FE[i],[p,q]=FE[j];if((b>z)!==(q>z)&&x<(p-a)*(z-b)/(q-b)+a)c=!c}return c};
const dF=(x,z)=>{let d=1e9;for(let i=0,j=FE.length-1;i<FE.length;j=i++)d=min(d,seg(x,z,FE[j],FE[i]));return vnutri(x,z)?-d:d},dP=(x,z)=>{let d=1e9;for(const[L,w]of DOR)d=min(d,lin(x,z,L)-w);return d},dW=(x,z)=>hyp(x-FONT[0],z-FONT[1])-FONT[2]+.12;
const dGaz=(x,z)=>max(dF(x,z)-(z<-125.5?1:.15),-dP(x,z),-dW(x,z)),dDor=(x,z)=>max(dP(x,z),dF(x,z)-(z<-118?1:.9));
// земля: область f<0 на общей сетке, края режутся точно по границе, узлы общие
function zemlya(m,f,h,Y,[x0,z0,WX,WZ]=[-60.5,-136,115,78]){const nx=ceil(WX/h),nz=ceil(WZ/h),N=nx+1,g=new Float64Array(N*(nz+1)),V=new Map,E=new Map,P=i=>[x0+i%N*h,z0+floor(i/N)*h],add=(x,z)=>m.v(x,Y(x,z),z,0,1,0,x,z);for(let i=0;i<g.length;i++)g[i]=f(...P(i));
 const nd=i=>{let r=V.get(i);if(r===undefined)V.set(i,r=add(...P(i)));return r},ed=(a,b)=>{const k=min(a,b)*1e5+max(a,b);let r=E.get(k);if(r===undefined){const p=P(a),q=P(b);let u=0,w=1;for(let t=0;t<14;t++){const c=(u+w)/2;f(lerp(p[0],q[0],c),lerp(p[1],q[1],c))<0?u=c:w=c}E.set(k,r=add(lerp(p[0],q[0],u),lerp(p[1],q[1],u)))}return r};
 const T=(...s)=>{const I=s.map(i=>g[i]<0),n=I[0]+I[1]+I[2];if(!n)return;if(n===3)return m.tri(...s.map(nd));const o=I.indexOf(n===1),A=s[o],B=s[(o+1)%3],C=s[(o+2)%3];if(n===1)m.tri(nd(A),ed(A,B),ed(A,C));else{const p=ed(B,A),q=ed(C,A);m.tri(p,nd(B),nd(C));m.tri(p,nd(C),q)}};
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*N+i,b=a+1,d=a+N,c=d+1;T(a,c,b);T(a,d,c)}}
const dPl=(x,z)=>max(.1-dF(x,z),(x<0?-119.5:-122.5)-z,x-lerp(52.9,57.2,(z+131.9)/50.4),lerp(-64.6,-61.4,(z+130.2)/97.5)-x);
const both=(m,s)=>{m.tri(s,s+1,s+3);m.tri(s,s+3,s+2);m.tri(s,s+3,s+1);m.tri(s,s+2,s+3)};
// карточка с листьями: o — середина низа, a — поворот, w и h — размеры, k — клетка снимка, нормаль смотрит от середины куста — свет мягкий
function kart(m,R,o,a,w,h,k,c,nc,t=0){const dx=cos(a),dz=sin(a),s=m.n,al=R(),fl=R()<.5?1:-1;for(const v of[0,1]){const q=v?1.06:.66;m.set(M.LEAF,c.map(e=>min(1,e*q)),al);for(const u of[-.5,.5]){const x=o[0]+dx*u*w-dz*t*v,y=o[1]+v*h,z=o[2]+dz*u*w+dx*t*v,n=[x-nc[0],(y-nc[1])*.9+.5,z-nc[2]],l=hyp(...n)||1;m.v(x,y,z,n[0]/l,n[1]/l,n[2]/l,k%4+.01+(fl*u+.5)*.98,(k>>2)+.985-v*.965)}}both(m,s)}
// плотная середина куста: листья без просветов, зимой и поздней осенью пропадает вместе с ними
function yadro(m,R,x,y,z,rx,ry,rz,c,k=6,a=9,b=6){const s=m.n;for(let j=0;j<=b;j++)for(let i=0;i<=a;i++){const p=i/a*2*PI,t=(j/b-.5)*PI,q=.88+R()*.2,e=cos(t),X=cos(p)*e,Y=sin(t),Z=sin(p)*e;m.set(M.LEAF,c.map(v=>min(1,v*(.62+.3*(Y+1)/2)*(.85+R()*.3))),R());m.v(x+X*rx*(i===a?.97:q),y+Y*ry*q,z+Z*rz*(i===a?.97:q),X,Y+.35,Z,k%4+.36+.30*(i%2),(k>>2)+.34+.28*(j%2))}for(let j=0;j<b;j++)for(let i=0;i<a;i++){const p=s+j*(a+1)+i,q=p+a+1;m.tri(p,q,q+1);m.tri(p,q+1,p+1)}}
const LISTR=[0x34412c,0x3c4a30,0x2f3c28,0x435035].map(v=>hex(v).map(e=>e*.92)),LIST=[0x2a2c29,0x2e302c,0x272925,0x34362f].map(v=>hex(v));
// сирень по панорамам с Невского, Казанской и канала: четыре группы по 4–7 старых кустов, сомкнутых в одну тёмную гору, снизу видны тонкие стволы. В июне цветёт: ближе к Невскому белая, у колоннады лиловая
// (кисти рисует shaders.js там, где в цвете листа синего больше, чем зелёного)
const KIST=[[[.87,.84,.89],[.84,.81,.87]],[[.56,.40,.55],[.62,.46,.60]],[[.84,.81,.86],[.58,.42,.56]]];
// листва лежит по поверхности холма внахлёст, как черепица: p — точка, f — курс наружу, e — наклон (0 отвесно, 1 плашмя)
function sheshuya(m,R,p,f,e,w,g,k,c,nc){const s=sin(e*1.45),q=cos(e*1.45);kart(m,R,[p[0]+cos(f)*g*s*.5,p[1]-g*q*.5,p[2]+sin(f)*g*s*.5],f+PI/2,w,g*q,k,c,nc,g*s)}
const vnutr=(L,i,x,y,z)=>L.some(([a,b,p,q,h],j)=>j!==i&&((x-a)/p/.8)**2+((z-b)/q/.8)**2+((y-h*.5)/h/.42)**2<1);
function siren(m,R,L,i){const[x,z,rx,rz,h,vid]=L[i],KS=KIST[vid],cv=[.52,.46,.5][vid]*(.6+.6*R()),y0=1.1+R()*.3,H=h-y0,cy=y0+H*.42;m.set(M.WOOD,0x2e2822,.5);
 for(let i=0;i<12;i++){const a=i*.524+R()*.42,e=.36+R()*.3,p=x+cos(a)*.34,q=z+sin(a)*.34,u=x+cos(a)*rx*e,v=z+sin(a)*rz*e,k=(R()-.5)*.3;m.tube([[p,-.05,q],[lerp(p,u,.35)+k,.5,lerp(q,v,.35)-k],[lerp(p,u,.75),1.1,lerp(q,v,.75)],[u,y0+1.1,v]],t=>.044-.023*t,4)}
 const T=LIST[R()*4|0];yadro(m,R,x,cy+.05,z,rx*.80,H*.47,rz*.80,T.map(v=>v*.50),1,11,6);
 const n=round(rx*rz*17);for(let j=0;j<n;j++){const Y=lerp(-.86,1,(j+.5)/n),f=j*2.39996+R()*.5,q=Y>0?sqrt(max(0,1-Math.pow(Y,2.6))):Math.pow(1+Y*Y*Y,.45),d=.88+R()*.18,p=[x+cos(f)*rx*q*d,cy+Y*(Y>0?H*.56:H*.44)*d,z+sin(f)*rz*q*d];if(vnutr(L,i,...p))continue;
  const e=max(0,min(.86,Y>0?Y*Y*.95+(R()-.5)*.5:(R()-.5)*.24)),w=1.35+R()*.75,g=1.1+R()*.5,c=R()<cv?KS[R()*2|0]:LIST[R()*4|0],t=.74+.26*max(0,min(1,(Y+.8)/1.3));sheshuya(m,R,p,f+(R()-.5)*.9,e,w,g,[0,1,2,1,2][R()*5|0],c.map(v=>v*t),[x,cy-1.1,z])}}
// стриженый куст: пологий холм из мелкого листа до самой земли, сверху светлее
function shar(m,R,x,z,rx,rz,h,rot=0,ton=1){const c=cos(rot),s=sin(rot),L=hex(0x535933).map(v=>v*ton),cy=h*.40,A=14,B=7,b0=m.n,ph=R()*9;
 for(let j=0;j<=B;j++)for(let i=0;i<=A;i++){const a=(i%A)/A*2*PI,Y=lerp(-1,1,j/B),q=Y>0?sqrt(max(0,1-Math.pow(Y,2.4))):1+.12*Y,d=.90+.05*sin(a*3+ph+Y*2)+.03*sin(a*5+ph*2),u=cos(a)*rx*q*d,v=sin(a)*rz*q*d;m.set(M.LEAF,L.map(e=>e*(.42+.36*max(0,(Y+1)/2))),R());m.v(x+c*u-s*v,cy+Y*(Y>0?h*.58:cy),z+s*u+c*v,(c*cos(a)-s*sin(a))*q,Y*.9+.25,(s*cos(a)+c*sin(a))*q,2.34+.32*(i%2),1.34+.30*(j%2))}
 for(let j=0;j<B;j++)for(let i=0;i<A;i++){const p=b0+j*(A+1)+i,q=p+A+1;m.tri(p,q,q+1);m.tri(p,q+1,p+1)}
 const n=round(13*(rx*rz+(rx+rz)*h*.5));for(let j=0;j<n;j++){const Y=lerp(-.72,1,(j+.5)/n),a=j*2.39996+R()*.4,q=Y>0?sqrt(max(0,1-Math.pow(Y,2.4))):1+.12*Y,d=.95+.05*sin(a*3+ph+Y*2)+.03*sin(a*5+ph*2)+R()*.05,u=cos(a)*rx*q*d,v=sin(a)*rz*q*d,p=[x+c*u-s*v,cy+Y*(Y>0?h*.58:cy)*d,z+s*u+c*v],e=max(0,min(.92,Y>0?Y*Y*.95+(R()-.5)*.22:(R()-.5)*.16)),t=.32+.68*max(0,min(1,(Y+.25)/1.2));sheshuya(m,R,p,a+rot+(R()-.5)*.6,e,.48+R()*.16,.38+R()*.12,3,L.map(v=>v*t*(.86+R()*.24)),[x,cy-h*.4,z])}}
// таволга: рыхлый куст пониже и посветлее, в июне с розовыми щитками
function tavolga(m,R,x,z,rx,rz,h){const L=hex(0x56684a);for(const e of[-.5,.5])yadro(m,R,x+e*rx,h*.42,z,rx*.6,h*.44,rz*.8,L.map(v=>v*.8),3,8,4);for(let i=0;i<34;i++){const a=i*2.4,e=.35+R()*.6,p=cos(a)*rx*e,q=sin(a)*rz*e;kart(m,R,[x+p,h*(.1+R()*.35),z+q],a+PI/2+(R()-.5),.9+R()*.6,h*(.5+R()*.25),R()<.5?3:6,R()<.3?[.80,.62,.70]:L.map(v=>v*(.8+R()*.3)),[x,0,z],(R()-.5)*.3)}}
// полоса роз: низкая подушка с цветами (cvet в shaders.js; синего больше, чем красного, — розы), по краю листья
function rozy(m,R,L,w,h,sort=0){let d=0,s=-1;const Q=[[0,.02],[.10,.72],[.5,1],[.9,.72],[1,.02]],lf=[],UV=[0];for(let j=1;j<5;j++)UV.push(UV[j-1]+hyp((Q[j][0]-Q[j-1][0])*w,(Q[j][1]-Q[j-1][1])*h));for(let i=0;i<L.length;i++){const a=L[max(0,i-1)],b=L[min(L.length-1,i+1)],l=hyp(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l,nz=(b[0]-a[0])/l;if(i)d+=hyp(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]);const r=m.n,e=.86+R()*.28;Q.forEach(([u,v],j)=>{const o=(u-.5)*w,k=.8+R()*.2;m.set(M.LEAF,[.93*k,(sort?.70:.88)*k,.95*k],R()*.4);m.v(L[i][0]+nx*o,h*v*e,L[i][1]+nz*o,nx*(u-.5)*1.6,.7,nz*(u-.5)*1.6,d+40,10+UV[j])});if(s>=0)for(let j=0;j<4;j++){m.tri(s+j,r+j+1,r+j);m.tri(s+j,s+j+1,r+j+1)}s=r;if(i%2)lf.push([L[i][0],L[i][1],atan2(b[1]-a[1],b[0]-a[0])])}
 for(const[x,z,a]of lf)kart(m,R,[x,.04,z],a+(R()-.5)*.8,.9+R()*.4,h*(1.05+R()*.3),R()<.5?3:6,LISTR[R()*4|0],[x,-.5,z],0)}
// нарезать линию шагом h
const shag=(P,h)=>{const o=[P[0]];for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],n=max(1,round(hyp(b[0]-a[0],b[1]-a[1])/h));for(let k=1;k<=n;k++)o.push([lerp(a[0],b[0],k/n),lerp(a[1],b[1],k/n)])}return o};
const sdvig=(L,e)=>L.map((p,i)=>{const a=L[max(0,i-1)],b=L[min(L.length-1,i+1)],l=hyp(b[0]-a[0],b[1]-a[1])||1;return[p[0]-(b[1]-a[1])/l*e,p[1]+(b[0]-a[0])/l*e]});
const TEM=0x1b1e1f,SER=0x24292a;
function ograda(m){const S=[];for(let i=0;i<FE.length;i++){const a=FE[i],b=FE[(i+1)%FE.length],nev=i===FE.length-1,n=max(1,round(hyp(b[0]-a[0],b[1]-a[1])/2.4));for(let k=0;k<n;k++){const p=[lerp(a[0],b[0],k/n),lerp(a[1],b[1],k/n)],q=[lerp(a[0],b[0],(k+1)/n),lerp(a[1],b[1],(k+1)/n)];if(dP((p[0]+q[0])/2,(p[1]+q[1])/2)>.3)S.push([p,q,nev])}}let d=0;
 for(const[p,q]of S){const l=hyp(q[0]-p[0],q[1]-p[1]),nx=(q[1]-p[1])/l,nz=-(q[0]-p[0])/l;m.set(M.GRATE,SER,5.5/255);for(const e of[1,-1]){const s=m.n;for(const[r,u]of e>0?[[p,d],[q,d+l]]:[[q,d+l],[p,d]])for(const y of[.05,1.05])m.v(r[0]+nx*.004*e,y,r[1]+nz*.004*e,nx*e,0,nz*e,u,-.06+1.2*y);m.tri(s,s+1,s+3);m.tri(s,s+3,s+2)}d+=l;m.set(M.METAL,SER);m.push().T(p[0],0,p[1]).RY(-atan2(q[1]-p[1],q[0]-p[0]));m.box(-.035,0,-.035,.035,1.14,.035,'xXzZY',3);m.box(-.055,1.14,-.055,.055,1.2,.055,'xXzZY',3);m.pop()}
 // гранитный бортик под решёткой со стороны Невского
 for(const [a,b,nev] of S)if(nev){const l=hyp(b[0]-a[0],b[1]-a[1]);m.set(M.STONE,0x9a8f88);m.push().T(a[0],0,a[1]).RY(-atan2(b[1]-a[1],b[0]-a[0]));m.box(0,0,-.16,l,.10,.16,'xXzZY',3);m.pop()}}
// чугунные тумбы с провисшими цепями по точкам
export function cepi(m,P,zam){m.set(M.METAL,0x16181a);P.forEach(([x,z],i)=>{m.push().T(x,0,z);m.lathe([[.11,0],[.11,.1],[.07,.15],[.06,.62],[.09,.67],[.085,.73],[0,.8]],7);m.pop();if(i<P.length-1||zam){const q=P[(i+1)%P.length],V=[];for(let k=0;k<=5;k++){const t=k/5;V.push([lerp(x,q[0],t),.66-.30*4*t*(1-t),lerp(z,q[1],t)])}m.tube(V,.022,3)}})}

// скамейка из белых реек на чёрных ножках, лицом к дорожке
function lavki(m){for(const[x,z]of LAV){let b=1e9,a=0;for(const L of[PE,PW])for(let i=1;i<L.length;i++){const d=seg(x,z,L[i-1],L[i]);if(d<b){b=d;const u=L[i][0]-L[i-1][0],v=L[i][1]-L[i-1][1],l=hyp(u,v),t=((x-L[i-1][0])*u+(z-L[i-1][1])*v)/l/l;a=atan2(L[i-1][0]+u*t-x,L[i-1][1]+v*t-z)}}
  m.push().T(x,.02,z).RY(a);m.set(M.SMOOTH,0xe9e7e0);for(let i=0;i<3;i++)m.box(-.95,.42,-.02+i*.15,.95,.455,.10+i*.15,'YzZ',3);for(let i=0;i<3;i++)m.box(-.95,.55+i*.14,-.10-i*.03,.95,.65+i*.14,-.07-i*.03,'YzZ',3);m.set(M.METAL,TEM);for(const e of[-.72,.72]){m.box(e-.03,0,-.12,e+.03,.42,-.06,'xXzZ',3);m.box(e-.03,0,.36,e+.03,.42,.42,'xXzZ',3);m.box(e-.03,.42,-.17,e+.03,.95,-.11,'xXzY',3)}m.pop()}
 // урны
 m.set(M.METAL,TEM);for(const[x,z]of URN){m.push().T(x,0,z);m.lathe([[.17,.05],[.21,.5],[.23,.62],[.19,.62],[.16,.4]],9);m.pop()}}
function fontan(m){const[x,z,r]=FONT;m.push().T(x,0,z);m.set(M.STONE,0x8f7f76);m.lathe([[r,0],[r,.30],[r+.05,.33],[r+.05,.42],[r-.62,.42],[r-.62,.05]],44);m.set(M.GLOSS,0x3c4a4b,.2);{const s=m.n;m.v(0,.27,0,0,1,0,0,0);for(let i=0;i<=40;i++){const a=i/40*2*PI;m.v(cos(a)*(r-.61),.27,sin(a)*(r-.61),0,1,0,cos(a)*r,sin(a)*r)}for(let i=0;i<40;i++)m.tri(s,s+2+i,s+1+i)}m.set(M.METAL,0x4a4c48,.78);m.lathe([[.5,.2],[.5,.40],[.42,.44],[0,.44]],14);m.pop()}
// цветник вокруг памятника: петунии ковром, у края тумбы с цепями
function klumba(m,R,x,z,r0,r1,c){const A=44,K=[[r0,.10],[r0+.35,.34],[(r0+r1)/2,.40],[r1-.45,.33],[r1-.1,.10],[r1,0]],s=m.n;for(const[r,y]of K)for(let i=0;i<=A;i++){const a=i/A*2*PI,X=cos(a)*r,Z=sin(a)*r,k=.86+R()*.14;m.set(M.LEAF,c.map(v=>v*k),R()*.4);m.v(x+X,y+(y>.2?(i%A?(R()-.5)*.05:0):0),z+Z,cos(a)*(r>(r0+r1)/2?.4:-.3),1,sin(a)*(r>(r0+r1)/2?.4:-.3),X+40,Z+48)}for(let j=0;j<K.length-1;j++)for(let i=0;i<A;i++){const a=s+j*(A+1)+i,b=a+A+1;m.tri(a,a+1,b+1);m.tri(a,b+1,b)}
 cepi(m,[...Array(14)].map((_,i)=>{const a=(i+.5)/14*2*PI;return[x+cos(a)*(r1+.35),z+sin(a)*(r1+.35)]}),1)}
// пьедестал: круглая площадка с низкими барабанами, квадратная ступень, суженный кверху камень с карнизом, золотые строки к Невскому
function pamyatnik(m,R,x,z,kto,NAD,o){klumba(m,R,x,z,3.75,7.25,o.kl);m.push().T(x,0,z).RY(PI);m.set(M.STONE,0x9c8a82);m.lathe([[3.8,0],[3.8,.38],[3.72,.44],[0,.44]],36);for(let i=0;i<8;i++){const a=(i+.5)/8*2*PI;m.push().T(cos(a)*3.3,.44,sin(a)*3.3);m.lathe([[.42,0],[.42,.2],[.36,.25],[0,.25]],14);m.pop()}
 m.set(M.STONE,o.gr);const bl=(w0,w1,y0,y1,t=9)=>{for(let i=0;i<4;i++){m.push().RY(i*PI/2);m.quad([-w0,y0,w0],[2*w0,0,0],[w1-w0===0?0:w0-w1,y1-y0,w1-w0],t);m.pop()}};
 // боковые грани трапецией: угол сводится точно
 const tr=(w0,w1,y0,y1)=>{for(let i=0;i<4;i++){m.push().RY(i*PI/2);const s=m.n,n=(w0-w1)/(y1-y0),l=hyp(1,n);for(const[u,y,w]of[[-1,y0,w0],[1,y0,w0],[-1,y1,w1],[1,y1,w1]])m.v(u*w,y,w,0,n/l,1/l,u*w,y);m.tri(s,s+1,s+3);m.tri(s,s+3,s+2);m.pop()}},ver=(w,y)=>m.box(-w,y-.01,-w,w,y,w,'Y',9);
 tr(1.45,1.45,.44,.86);ver(1.45,.86);tr(1.22,1.18,.86,1.06);tr(1.18,1.10,1.06,1.16);tr(1.10,.99,1.16,3.10);tr(.99,1.16,3.10,3.22);tr(1.16,1.16,3.22,3.36);ver(1.16,3.36);tr(.95,.95,3.36,3.52);ver(.95,3.52);
 // буквы: издали строка золота
 m.set(M.GOLD,0xd9a848);const w=y=>lerp(1.10,.99,(y-1.16)/1.94)+.006;NAD.forEach((t,i)=>{const y=2.66-i*.2,k=min(.082,1.7/t.length);let X=-t.length*k/2;for(const c of t){if(c!==' ')m.quad([X,y,w(y)],[k*.62,0,0],[0,.105,-.006],9);X+=k}});
 m.push().T(0,3.57,0);polkovodec(m,kto,{mat:M.METAL,a:.78,...o.br});m.pop();m.pop()}
// ── летние кафе у ограды: у Барклая навес с киоском, у Кутузова три больших зонта. Места и размеры — пересечения взглядов с Казанской улицы и с канала ──
const VIN=0x7d2029,stul=(m,x,z,a)=>{m.push().T(x,0,z).RY(a);m.set(M.METAL,0x1b1d1e);for(const[u,v]of[[-.19,-.19],[.19,-.19],[-.19,.19],[.19,.19]])m.box(u-.012,0,v-.012,u+.012,v<0?.86:.45,v+.012,'xXzZ',9);m.box(-.21,.44,-.21,.21,.47,.21,'yYxXzZ',9);m.box(-.2,.62,-.2,.2,.84,-.185,'YzZ',9);m.pop()},stol=(m,R,x,z,n=3)=>{m.push().T(x,0,z);m.set(M.METAL,0x1b1d1e);m.lathe([[.24,0],[.22,.03],[.03,.05],[.03,.71]],8);m.set(M.SMOOTH,0x2a2624);m.cyl(0,.71,0,.36,.03,12,undefined,1);m.pop();const q=R()*6;for(let i=0;i<n;i++){const a=q+i*2*PI/n+R()*.4;stul(m,x+sin(a)*.72,z+cos(a)*.72,a+PI)}};
// полотно с двух сторон: четыре угла по кругу
const polot=(m,a,b,c,d)=>{const e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],N=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],l=hyp(...N)||1;for(const s of[1,-1]){const k=m.n;[a,b,c,d].forEach((v,i)=>m.v(...v,s*N[0]/l,s*N[1]/l,s*N[2]/l,i&1,i>>1));if(s>0){m.tri(k,k+1,k+2);m.tri(k,k+2,k+3)}else{m.tri(k,k+2,k+1);m.tri(k,k+3,k+2)}}};
// шатёр: край на высоте y, вершина v, кайма вниз
const shatr=(m,rx,rz,y,v,kr=.14)=>{const P=[[-rx,-rz],[rx,-rz],[rx,rz],[-rx,rz]];for(let i=0;i<4;i++){const[a,b]=P[i],[c,d]=P[(i+1)%4];polot(m,[a,y,b],[c,y,d],[c*.05,v,d*.05],[a*.05,v,b*.05]);polot(m,[a,y-kr,b],[c,y-kr,d],[c,y,d],[a,y,b])}};
function kiosk(m,w=1.5,d=1.1){m.set(M.METAL,0x8b8f90);m.box(-w,0,-d,w,1.12,d,'xXYzZ',3);m.set(M.SMOOTH,0x1d1b1a);m.box(-w+.03,1.12,-d+.03,w-.03,2.08,d-.55,'xXzZ',3);m.set(M.METAL,0x2a2c2d);for(const x of[-w,w-.07])for(const z of[-d,d-.07])m.box(x,1.12,z,x+.07,2.12,z+.07,'xXzZ',3);m.set(M.SMOOTH,0xd9d2c4);m.box(-w,2.0,d-.02,w,2.12,d+.05,'xXyYZ',3);m.set(M.SMOOTH,0xa88a62);m.box(w-.55,1.2,d-.06,w-.1,1.96,d-.02,'xXyYZ',3);m.set(M.SMOOTH,VIN);shatr(m,w+.4,d+.5,2.1,2.8,.12)}
function kafe(m){const R=rng(77);
 // у Барклая: длинный навес на чёрных стойках, киоск с красным шатром, морозильный ларь
 m.push().T(-31.75,0,-101.45).RY(-1.322);m.set(M.METAL,0x17191a);for(const u of[-3,0,3])for(const v of[-1.1,1.1])m.box(u-.05,0,v-.05,u+.05,v<0?2.72:2.12,v+.05,'xXzZ',3);m.box(-3.18,2.72,-1.2,3.18,2.84,-1.06,'xXyYzZ',3);m.set(M.SMOOTH,VIN);polot(m,[-3.2,1.98,1.25],[3.2,1.98,1.25],[3.2,2.74,-1.15],[-3.2,2.74,-1.15]);polot(m,[-3.2,1.76,1.26],[3.2,1.76,1.26],[3.2,1.98,1.25],[-3.2,1.98,1.25]);m.set(M.WOOD,0x3a2c24);m.box(-3.15,0,.95,-2.1,.72,1.25,'xXYzZ',3);for(const[u,v,n]of[[-1.6,.2,4],[0,-.3,3],[1.5,.3,4],[2.7,-.4,2]])stol(m,R,u,v,n);
  m.push().T(5.1,0,.1);kiosk(m);m.set(M.METAL,0xb9bdbf);m.box(1.75,.1,-.4,3.15,.86,.5,'xXyzZ',3);m.set(M.GLOSS,0x55646c);m.box(1.75,.86,-.4,3.15,.93,.5,'xXYzZ',3);m.set(M.LEATHER,0x202223);m.push().T(1.2,0,1.5);m.lathe([[.2,0],[.24,.7],[.2,.72],[0,.72]],9);m.pop();m.pop();m.pop();
 // у Кутузова: три зонта 3,5 на 3,5 метра, под ними столики, рядом киоск
 for(const[i,[x,z]]of[[31.8,-103.1],[33.1,-106.2],[34.4,-109.3]].entries()){m.push().T(x,0,z).RY(-.25+i*.05);m.set(M.METAL,0x3a3c3d);m.cyl(0,0,0,.035,2.6,6);m.set(M.STONE,0x55504c);m.box(-.3,0,-.3,.3,.09,.3,'xXYzZ',3);m.set(M.SMOOTH,VIN);shatr(m,1.72,1.72,1.94,2.62,.18);for(const[u,v]of[[-.85,-.8],[.9,.8],[-.8,.95],[.9,-.9]])if(R()<.85)stol(m,R,u,v,2+(R()*2|0));m.pop()}
 m.push().T(28.5,0,-98.2).RY(PI/2+.3);kiosk(m,1.35,1.05);m.pop()}
export function skver(m,O){const R=rng(1901),be=n=>{m.begin(n,'cen');m.push().T(...O).RY(-.3002)},en=()=>{m.pop();m.end()};
 be('Казанский сад земля');m.set(M.GRASS,0x828284);zemlya(m,dGaz,1.3,(x,z)=>.012+.05*min(1,max(0,-dGaz(x,z))/.7));m.set(M.ASPHALT,0x8c7976);zemlya(m,dDor,1.6,()=>.022);m.set(M.ASPHALT,0xbcbdbe);zemlya(m,dPl,2.4,(x,z)=>.004+.028*min(1,max(0,-dPl(x,z))),[-66,-124,126,94]);fontan(m);
 // замеры света: без них ёлка, снег на памятниках и люди брали бы свет от фонарей у Зингера
 for(const[x,z]of KLUM){for(let i=0;i<4;i++){const a=(i+.5)/2*PI;m.probe(x+cos(a)*9.4,1.2,z+sin(a)*9.4)}for(let i=0;i<3;i++){const a=(i+.25)/1.5*PI;m.probe(x+cos(a)*5.6,1,z+sin(a)*5.6)}for(const e of[-1,1])m.probe(x+e*2.4,5.4,z-1.2)}
 for(const[x,z]of[[9,-113],[-9,-113],[0,-126],[0,-104],[21,-104],[-21,-104],[33,-113],[-33,-113],[15,-127],[-15,-127],[0,-80]])m.probe(x,1.3,z);en();
 be('Казанский сад кусты');
 SIREN.forEach((_,i)=>siren(m,R,SIREN,i));
 // стриженая изгородь: места и размеры кустов — пересечения взглядов с восьми панорам
 for(const[x,z,a,b,h,r=0]of[[44.9,-125.6,2.15,1.7,2.15,-.1],[41.7,-124.8,1.8,1.6,2.1],[37.9,-124.6,2.35,1.9,2.2,.08],[35.4,-119.4,1.85,1.75,2.05],[32,-121,2.15,1.95,2.15],[42.8,-122.2,1.8,1.5,1.85],[39,-121.1,1.9,1.6,1.95],
  [-33.3,-115.8,1.85,1.8,2.1],[-34.3,-119.3,1.7,1.65,2.05],[-36.9,-121.4,1.65,1.5,2],[-40.2,-120.4,1.75,1.6,2.1],[-42.8,-118.8,1.5,1.35,2],[-44.8,-120.7,2.6,1.9,2.25,.05],[-48.7,-121,2,1.6,2.1],[-50.8,-120,1.5,1.2,2]])shar(m,R,x,z,a,b,h,r);
 tavolga(m,R,-52.6,-122.4,1.4,1.3,1.5);tavolga(m,R,-55.7,-121.4,2.1,1.7,1.65);
 // низкие шары у дорожек: на востоке четыре, на западе пять, ближе к боковой дорожке
 for(let i=0;i<4;i++)shar(m,R,17.7+(i%2)*.35,-98.2+i*2.35,1.36,1.3,1.62+R()*.2,0,1.1);for(let i=0;i<5;i++)shar(m,R,-17.6-(i%2)*.35,-96.3+i*2.15,1.3,1.22,1.55+R()*.2,0,1.1);en();
 be('Казанский сад розы');rozy(m,R,shag(gl([[46.6,-128],[43,-128.1],[39,-127.9],[35.2,-126.4],[32.4,-124.2],[29.6,-122.9]],3),.62),1.5,.92,1);rozy(m,R,shag(gl([[-30.6,-120],[-32.4,-121.7],[-34.6,-123.4],[-37.4,-124.4]],3),.62),1.3,.85);
 for(const[L,e]of[[PE,3.05+.7],[PW,-3.05-.7]]){const Q=shag(sdvig(L,e),.62).filter(p=>dGaz(...p)<-.3);let c=[];for(const p of Q){if(c.length&&hyp(p[0]-c[c.length-1][0],p[1]-c[c.length-1][1])>1.6){if(c.length>2)rozy(m,R,c,1.15,.6);c=[]}c.push(p)}if(c.length>2)rozy(m,R,c,1.15,.6)}en();
 be('Казанский сад решётка');ograda(m);{const a=FE[FE.length-1],b=FE[0],n=37;let c=[];const po=()=>{if(c.length>1)cepi(m,c);c=[]};for(let i=0;i<=n;i++){const v=lerp(-14.8,96.1,i/n);if(v>51&&v<56.3||dP(lerp(a[0],b[0],i/n),lerp(a[1],b[1],i/n)-.93)<.45){po();continue}c.push([lerp(a[0],b[0],i/n),lerp(a[1],b[1],i/n)-.93])}po();
  // низкий гранитный бортик по кромке, у дорожек прерывается
  const l=hyp(b[0]-a[0],b[1]-a[1]),g=[-(b[1]-a[1])/l,(b[0]-a[0])/l],P=t=>[lerp(a[0],b[0],t)+g[0],lerp(a[1],b[1],t)+g[1]],ok=t=>dP(...P(t))>.05;m.set(M.STONE,0x8f8a84);let s=0;for(let i=1;i<=220;i++)if(!ok(i/220)||i===220){if(ok(s/220)&&i-s>1){const p=P(s/220),q=P((i-(i<220))/220),d=[q[0]-p[0],q[1]-p[1]],w=[g[0]*.14,g[1]*.14];m.quad([p[0]+w[0],0,p[1]+w[1]],[d[0],0,d[1]],[0,.09,0],3);m.quad([p[0]+w[0],.09,p[1]+w[1]],[d[0],0,d[1]],[-w[0],0,-w[1]],3)}s=i}else if(!ok(s/220))s=i}lavki(m);en();
 // слово «лето» в имени куска: в ноябре и зимой он не рисуется (render.js, pick)
 be('Казанский кафе лето');kafe(m);en();
 be('Казанский полководцы');pamyatnik(m,R,...KLUM[0],'kut',['ФЕЛЬДМАРШАЛУ','КНЯЗЮ','КУТУЗОВУ СМОЛЕНСКОМУ','1812.'],{gr:0x665b57,kl:[.96,.93,.98],br:{c0:[.024,.026,.026],c1:[.090,.102,.094],cm:[.046,.053,.050]}});pamyatnik(m,R,...KLUM[1],'bar',['ФЕЛЬДМАРШАЛУ','КНЯЗЮ','БАРКЛАЮ ДЕ ТОЛЛИ','1812, 1813, 1814 и 1815.'],{gr:0x635b58,kl:[.92,.80,.94],br:{c0:[.024,.032,.032],c1:[.110,.150,.142],cm:[.050,.068,.066]}});en()}
// ── Казанский мост: Невский идёт через канал сплошным асфальтом 94 м, вода видна только за парапетами на северном и южном краю. Оси карты: x на восток, z на юг ──
const SEV=[[1339.7,92.3],[1356.7,96.2],[1355.4,103.4],[1338.2,99.4]],DOR2=[[1338.2,99.4],[1355.4,103.4],[1353.6,112.6],[1351,126.4],[1350,131.3],[1351.2,131.8],[1351.7,132.5],[1351.7,133.2],[1343.2,176.3],[1342.9,177],[1342.2,177.5],[1341.2,177.4],[1339.8,184.8],[1339.1,188.2],[1322.1,184.4],[1323.5,178.3],[1330,149.3],[1334.3,130.2],[1335.2,126],[1336.3,117.9],[1337.9,106.2]];
const vP=(P,x,z)=>{let c=false,d=1e9;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[p,q]=P[j];if((b>z)!==(q>z)&&x<(p-a)*(z-b)/(q-b)+a)c=!c;d=min(d,seg(x,z,P[j],P[i]))}return c?-d:d};
// меньше нуля — на мосту, положительное — метры до него
export const naMostu=(x,z)=>x<1300||x>1375||z<80||z>200?99:min(vP(SEV,x,z),vP(DOR2,x,z));
export const naKlumbe=(x,z)=>KLUM.some(q=>hyp(x-q[0],z-q[1])<7.3);
const ryad=(L,n)=>{const D=[0];for(let i=1;i<L.length;i++)D.push(D[i-1]+hyp(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]));return[...Array(n+1)].map((_,k)=>{const s=D[D.length-1]*k/n;let i=1;while(i<D.length-1&&s>D[i])i++;const t=(s-D[i-1])/(D[i]-D[i-1]||1);return[lerp(L[i-1][0],L[i][0],t),lerp(L[i-1][1],L[i][1],t)]})};
// настил между двумя ломаными: A западнее, B восточнее, обе с севера на юг
const nast=(m,A,B,n,k,y)=>{const P=ryad(A,n),Q=ryad(B,n),s=m.n;for(let j=0;j<=n;j++)for(let i=0;i<=k;i++){const x=lerp(P[j][0],Q[j][0],i/k),z=lerp(P[j][1],Q[j][1],i/k);m.v(x,y.call?y(z,i/k):y,z,0,1,0,x,z)}for(let j=0;j<n;j++)for(let i=0;i<k;i++){const a=s+j*(k+1)+i,b=a+k+1;m.tri(a,b,b+1);m.tri(a,b+1,a+1)}};
const bord=(m,P,w=.13)=>{m.set(M.STONE,0xa8a29a);for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],l=hyp(b[0]-a[0],b[1]-a[1]);if(l<.05)continue;m.push().T(a[0],0,a[1]).RY(-atan2(b[1]-a[1],b[0]-a[0]));m.box(0,-.15,-w,l,.015,w,'YzZ',2.6);m.pop()}};
// гранитный парапет: плиты по 2,3 м, по концам блоки потолще
function parapet(m,a,b){const l=hyp(b[0]-a[0],b[1]-a[1]),n=round((l-1.2)/2.3);m.push().T(a[0],0,a[1]).RY(-atan2(b[1]-a[1],b[0]-a[0]));m.set(M.STONE,0xa08c82);for(const x of[0,l-.62])m.rbox(x,-.1,-.3,x+.62,1.12,.3,.03,2.2);m.set(M.STONE,0x988a83);for(let i=0;i<n;i++){const p=.62+(l-1.24)*i/n,q=.62+(l-1.24)*(i+1)/n;m.rbox(p+.004,-.1,-.21,q-.004,1,.21,.025,2.2)}m.pop()}
// «зебра» от a к b двумя рядами плашек вдоль движения
function zebra(m,a,b,len,gap=.35){const l=hyp(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/l,(b[1]-a[1])/l],v=[u[1],-u[0]],n=floor(l/.95);m.set(M.SMOOTH,0xb9b6ac);for(let i=0;i<n;i++)for(const s of[-len/2,gap/2]){const t=(i+.25)*l/n,h=len/2-gap/2;m.quad([a[0]+u[0]*t+v[0]*s,-.122,a[1]+u[1]*t+v[1]*s],[u[0]*.47,0,u[1]*.47],[v[0]*h,0,v[1]*h],4)}}
export function most(m,CX,CW){m.begin('Казанский мост','cen');m.push().T(CX,0,0);
 // проезжая часть и стоянка у собора; края уходят на полметра под соседний асфальт и тротуар
 m.set(M.ASPHALT,0xb2b6bc);nast(m,[[1337.6,98.7],[1337.4,106.2],[1335.8,117.9],[1334.7,126],[1333.9,130.2],[1329.7,149.3],[1323.2,178.3],[1321.9,184.6]],[[1355.9,103],[1352.6,122],[1352.1,133.2],[1343.6,176.3],[1341.8,178.4],[1339.3,188.1]],19,4,(z,t)=>t?-.134:-.134+.127*min(1,max(0,(z-127)/4)));
  {const L=[[1334.9,131],[1330.6,149.4],[1324.1,178.4],[1323.6,181.2]];m.set(M.SMOOTH,0xb9b6ac);for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i],l=hyp(b[0]-a[0],b[1]-a[1]),vx=(b[1]-a[1])/l*.12,vz=-(b[0]-a[0])/l*.12;m.quad([b[0],-.012,b[1]],[a[0]-b[0],0,a[1]-b[1]],[vx,-.002,vz],3)}}
 // северный тротуар с фонарями — асфальт с гранитным бортом, южный — полоса больших плит
 m.set(M.PAVER,0xa7a199);nast(m,[SEV[0],[1338.7,99.5]],[SEV[1],SEV[2]],2,4,0);bord(m,[[1337.1,99.1],[1338.7,99.5],[1355.4,103.4]]);bord(m,[[1334.3,127.4],[1334.8,127.9],[1334.5,129]]);
 m.set(M.STONE,0x9d918c);nast(m,[[1322.5,182.3],[1322.1,184.4]],[[1339.6,186],[1339.1,188.2]],1,8,0);bord(m,[[1322.5,182.3],[1339.7,186.1]]);
 parapet(m,SEV[0],SEV[1]);parapet(m,[1322.1,184.4],[1339.1,188.2]);
 // северная стенка моста с пологой аркой: её видно с набережной и с крыши
 {const a=SEV[1],b=SEV[0],l=hyp(b[0]-a[0],b[1]-a[1]),r=6.4,c=l/2,Y=CW-.6,A=x=>-2.65+1.6*sqrt(max(0,1-((x-c)/r)**2)),N=14;
  const d=[(b[0]-a[0])/l,(b[1]-a[1])/l],n=[-d[1],d[0]],at=(x,y,g)=>[a[0]+d[0]*x-n[0]*g,y,a[1]+d[1]*x-n[1]*g],kv=(p,q,r2,s2)=>{const e=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],f=[s2[0]-p[0],s2[1]-p[1],s2[2]-p[2]],X=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],L=hyp(...X)||1,k=m.n;for(const v of[p,q,r2,s2])m.v(...v,X[0]/L,X[1]/L,X[2]/L,v[0]*d[0]+v[2]*d[1],v[1]);m.tri(k,k+1,k+2);m.tri(k,k+2,k+3)};
  m.set(M.STONE,0x8f847c);kv(at(0,Y,0),at(c-r,Y,0),at(c-r,0,0),at(0,0,0));kv(at(c+r,Y,0),at(l,Y,0),at(l,0,0),at(c+r,0,0));
  for(let i=0;i<N;i++){const x0=c-r*cos(PI*i/N),x1=c-r*cos(PI*(i+1)/N);kv(at(x0,A(x0),0),at(x1,A(x1),0),at(x1,0,0),at(x0,0,0));m.set(M.STONE,0x6e655f);kv(at(x1,A(x1),0),at(x0,A(x0),0),at(x0,A(x0),16),at(x1,A(x1),16));m.set(M.STONE,0x8f847c)}
  m.set(M.STONE,0x6e655f);kv(at(c-r,Y,0),at(c-r,Y,16),at(c-r,-2.65,16),at(c-r,-2.65,0));kv(at(c+r,Y,16),at(c+r,Y,0),at(c+r,-2.65,0),at(c+r,-2.65,16));m.set(M.STONE,0x14120f);kv(at(c-r,Y,16),at(c+r,Y,16),at(c+r,-1,16),at(c-r,-1,16))}
 zebra(m,[1335.6,129.6],[1359.6,135.2],4.2);zebra(m,[1371.6,108],[1365.6,133.8],4.4);
 m.pop();m.end()}
// ── решётка канала Грибоедова: гранитный цоколь, чугунные овалы (узор 6 в fasad_gl.js), тумбы через 6,6 м. Местные оси куска набережной: x вдоль, z поперёк, u0 — сколько пройдено по линии ──
export function kanalnaya(m,l,u0,bl){const z=.12,Y=.25;m.set(M.STONE,0x9d8a80);m.box(0,-.02,z-.2,l,Y,z+.2,'YzZ',2.2);m.set(M.GRATE,0x15191b,6.5/255);for(const e of[1,-1]){const s=m.n;for(const x of e>0?[0,l]:[l,0])for(const y of[0,.76])m.v(x,Y+y,z,0,0,e,u0+x,y);m.tri(s,s+2,s+3);m.tri(s,s+3,s+1)}
 m.set(M.METAL,0x15191b);m.box(0,.94,z-.03,l,.995,z+.03,'yYzZ',9);
 for(let k=ceil(u0/6.6-1e-6);k*6.6<u0+l-1e-6;k++){const x=k*6.6-u0;m.set(M.STONE,0xa8958a);if(!bl){m.box(x-.25,0,z-.25,x+.25,1.03,z+.25,'xXzZY',2.2);continue}m.box(x-.3,-.02,z-.3,x+.3,.16,z+.3,'xXzZY',2.2);m.box(x-.24,.16,z-.24,x+.24,.86,z+.24,'xXzZ',2.2);m.box(x-.29,.86,z-.29,x+.29,.95,z+.29,'xXyYzZ',2.2);m.box(x-.17,.95,z-.17,x+.17,1.06,z+.17,'xXzZY',2.2)}}
// ── Башня Городской думы, Невский, 33: пять граней, красная с белым, часы, площадка и мачта телеграфа. Размеры сняты с панорам: карниз под площадкой 33,9 м, кровля 41,8, верх мачты 57 ──
export function duma(m,CX){m.begin('Невский башня Думы','cen');m.push().T(CX+1523.45,0,187.6);const KR=0xb0463b,BL=0xe3e0d6,F0=-23.5*PI/180,W=2*PI/5,ap=.80902,sd=1.17557;
 const pr=(y0,y1,r0,r1=r0,t=3)=>{for(let k=0;k<5;k++){const a=F0+W*(k+1),b=F0+W*k,p=[cos(a)*r0,y0,sin(a)*r0];m.quad(p,[cos(b)*r0-p[0],0,sin(b)*r0-p[2]],[(cos(a)*r1-p[0]),y1-y0,(sin(a)*r1-p[2])],t)}},kr=(y,r)=>{const V=[0,1,2,3,4].map(k=>[cos(F0+W*k)*r,sin(F0+W*k)*r]),s=m.n;m.v(0,y,0,0,1,0,0,0);for(const[x,z]of V)m.v(x,y,z,0,1,0,x,z);for(let k=0;k<5;k++)m.tri(s,s+1+(k+1)%5,s+1+k)},gr=f=>{for(let k=0;k<5;k++){const a=F0+W*(k+.5);m.push().RY(-atan2(-cos(a),sin(a)));f(k);m.pop()}};
 const karn=(y0,y1,r0,r1)=>{const h=y1-y0;m.set(M.PLASTER,BL);pr(y0,y0+h*.45,r0);pr(y0+h*.45,y0+h*.7,r0,r1);pr(y0+h*.7,y1,r1);kr(y1,r1)},okno=(w,y0,y1,z)=>{m.set(M.PLASTER,BL);m.box(-w/2-.28,y0-.3,z,w/2+.28,y1+.34,z+.1,'xXyYZ',3);m.set(M.GLOSS,0x1b2126);m.box(-w/2,y0,z,w/2,y1,z+.12,'Z',9);m.set(M.PLASTER,0xd9d7cf);m.box(-.05,y0,z,.05,y1,z+.15,'xXZ',9);for(const q of[.36,.68])m.box(-w/2,lerp(y0,y1,q)-.04,z,w/2,lerp(y0,y1,q)+.04,z+.14,'yYZ',9)},pil=(r,w,y0,y1,kap)=>{const z=r*ap,x=r*sd/2;m.set(M.PLASTER,BL);for(const e of[-1,1]){const a=e<0?-x-.09:x-w,b=e<0?-x+w:x+.09;m.box(a,y0,z,b,y1-kap,z+.13,'xXZ',3);m.box(a-.07,y1-kap,z,b+.07,y1,z+.24,'xXyZ',3)}};
 m.set(M.STONE,0x8c847c);pr(-.1,1.3,6.42);kr(1.3,6.42);m.set(M.PLASTER,KR);pr(1.3,20.4,6.3);gr(()=>{pil(6.3,.9,1.3,20.4,1.05);okno(1.7,15,18.3,6.3*ap);okno(1.7,8.6,11.8,6.3*ap);okno(1.9,2.3,5.6,6.3*ap)});m.set(M.PLASTER,BL);pr(20.4,21.3,6.42);karn(21.3,22,6.6,7.1);
 m.set(M.PLASTER,KR);pr(22,23,5.8);m.set(M.PLASTER,BL);pr(23,23.45,5.9);kr(23.45,5.9);m.set(M.PLASTER,KR);pr(23.45,31.6,5.5);
 gr(()=>{const z=5.5*ap;pil(5.5,.82,23.45,31.6,1.15);okno(1.5,24.2,26.9,z);m.set(M.PLASTER,BL);m.box(-2.4,27.5,z,2.4,28.15,z+.1,'yYZ',3);
  // часы: белый круг, часовые деления, стрелки
  m.push().T(0,30,z+.1);m.set(M.SMOOTH,0xf2f0ea);const D=[],N=20;for(let i=0;i<N;i++)D.push([cos(i/N*2*PI)*1.12,sin(i/N*2*PI)*1.12]);m.fan(D,.02,1);m.set(M.METAL,0x15171b,.8);for(let i=0;i<12;i++){m.push().RZ(i*PI/6);m.box(-.035,.8,.02,.035,1.0,.04,'Z',9);m.pop()}for(const[a,h,w]of[[-3.35/12*2*PI,.58,.07],[-21/60*2*PI,.86,.045]]){m.push().RZ(a);m.box(-w,-.16,.02,w,h,.06,'Z',9);m.pop()}m.pop()});
 m.set(M.PLASTER,BL);pr(31.6,32.1,5.62);m.set(M.PLASTER,KR);pr(32.1,32.7,5.55);karn(32.7,33.9,5.75,6.35);m.set(M.PLASTER,KR);pr(33.9,34.6,5.2);m.set(M.PLASTER,BL);pr(34.6,36.4,5);m.set(M.PLASTER,KR);gr(()=>m.box(-1.6,35.05,5*ap,1.6,35.85,5*ap+.05,'xXyYZ',3));karn(36.4,36.9,5.1,5.45);
 m.set(M.GRATE,0x1a1d1f,5.5/255);for(const e of[1,-1])for(let k=0;k<5;k++){const a=F0+W*(k+(e>0?1:0)),b=F0+W*(k+(e>0?0:1)),r=5.25,s=m.n,c=F0+W*(k+.5);for(const[q,u]of[[a,0],[b,r*sd]])for(const y of[0,1.05])m.v(cos(q)*r,36.9+y,sin(q)*r,cos(c)*e,0,sin(c)*e,u,y);m.tri(s,s+2,s+3);m.tri(s,s+3,s+1)}
 m.set(M.PLASTER,KR);pr(36.9,41,3.74);gr(()=>{const z=3.74*ap;m.set(M.PLASTER,BL);for(const e of[-1,1])for(const x of[1.98,1.06])m.box(e*x-.17,36.9,z,e*x+.17,41,z+.09,'xXZ',3);const w=.62,P=[[-w,37.2],[w,37.2]];for(let i=0;i<=8;i++)P.push([cos(i*PI/8)*w,39.55+sin(i*PI/8)*w]);m.fan(P.map(([x,y])=>[x*1.32,y>38?39.55+(y-39.55)*1.3:y]),z+.04,1);m.set(M.GLOSS,0x1b2126);m.fan(P,z+.07,1)});karn(41,41.8,3.85,4.3);m.set(M.TIN,0x6d7678);pr(41.8,42.5,4.1,1.2);kr(42.5,1.2);
 // мачта: пирамида из тонких стоек, шест и «корзина» с тремя кольцами
 m.set(M.METAL,0x23282b,.8);const ko=(y,r,q=.045,n=8)=>m.tube([...Array(n)].map((_,i)=>[cos(i/n*2*PI)*r,y,sin(i/n*2*PI)*r]),q,3,true);for(let i=0;i<8;i++){const a=i*PI/4;m.tube([[cos(a)*3,41.9,sin(a)*3],[cos(a)*.12,50.9,sin(a)*.12]],.055,3);m.tube([[cos(a)*.1,54,sin(a)*.1],[cos(a)*1.6,54.35,sin(a)*1.6],[cos(a)*2.05,55.8,sin(a)*2.05],[cos(a)*1.45,57.2,sin(a)*1.45]],.045,3)}m.tube([[0,41.8,0],[0,57.1,0]],.09,4);ko(43.1,2.62);ko(45.2,1.95);ko(48,1.05);ko(54.35,1.6);ko(55.8,2.05,.055);ko(57.2,1.45);
 m.pop();m.end()}
// ── фонарь Невского: чугунная тумба-колокол, ваза с петуниями, два плафона вдоль проспекта и шар наверху. Размеры сняты с панорамы у сквера: шар на 10,2 м, плафоны на 8,5, цветы на 2,2 ──
export function fonarNev(m,x,z,a,R){const CH=0x24221f;m.push().T(x,0,z).RY(a);m.set(M.METAL,CH);m.lathe([[.42,-.02],[.42,.15],[.36,.22],[.30,.55],[.29,.80],[.32,1.10],[.33,1.17],[.19,1.21],[.17,1.30],[.25,1.42],[.265,1.51],[.20,1.64],[.10,1.70]],14);m.lathe([[.12,2.0],[.12,2.9],[.10,3.0],[.085,4.6],[.08,6.1],[.15,6.2],[.18,6.28],[.09,6.4],[.06,6.6],[.06,7.3],[.12,7.45],[.06,7.6],[.05,8.95],[.09,9.05],[.05,9.2],[.045,9.8],[.13,9.93],[.13,9.97],[0,9.98]],9);
 m.set(M.METAL,0x1f4a2e);m.lathe([[.10,1.69],[.24,1.74],[.36,1.88],[.42,2.03],[.44,2.06],[.12,2.07]],16);
 // петунии: подушка в вазе и рваная кромка по краю; половина куста малиновая, половина белая (палитра в shaders.js, v больше 58)
 {const A=16,K=[[.38,2.02],[.52,2.07],[.55,2.15],[.43,2.27],[.22,2.34],[.09,2.35]],W=[0,.15,.24,.41,.63,.77],s=m.n,rd=Array.from({length:A},()=>.92+R()*.18);for(let j=0;j<K.length;j++)for(let i=0;i<=A;i++){const q=i/A*2*PI,e=K[j][0]*(j<5?rd[i%A]:1),c=.88+(i%A*7%5)*.03;m.set(M.LEAF,[c,c*.9,c*.98],.2);m.v(cos(q)*e,K[j][1]+(j&&j<5?(rd[(i*3+j)%A]-1)*.4:0),sin(q)*e,cos(q)*(1-j*.16),.35+j*.13,sin(q)*(1-j*.16),40+q*.52,66+W[j])}for(let j=0;j<K.length-1;j++)for(let i=0;i<A;i++){const p=s+j*(A+1)+i,q=p+A+1;m.tri(p,q,q+1);m.tri(p,q+1,p+1)}
  for(let i=0;i<14;i++){const q=(i+R()*.7)/14*2*PI,b=.17+R()*.05,n=m.n,c=.86+R()*.14,tx=-sin(q),tz=cos(q),Y=2.17+R()*.05;m.set(M.LEAF,[c,c*.9,c*.98],.9);for(const[u,v]of[[-1,0],[1,0],[1,1],[-1,1]]){const r=.47+v*.17;m.v(cos(q)*r+tx*u*b,Y-v*(.17+.03*u),sin(q)*r+tz*u*b,cos(q)*.8,.6,sin(q)*.8,40+(q+u*b/.56)*.52,69+v*.24)}both(m,n)}}
 for(const e of[-1,1]){m.set(M.METAL,CH);m.tube([[0,7.55,0],[e*.25,7.95,0],[e*.62,8.75,0],[e*.86,9.12,0],[e*1.0,9.05,0],[e*.95,8.86,0]],t=>.032-.008*t,5);m.tube([[0,8.75,0],[e*.22,8.98,0],[e*.42,8.86,0],[e*.36,8.62,0],[e*.22,8.68,0]],.016,3);m.push().T(e*.95,0,0);m.lathe([[.27,8.48],[.29,8.50],[.25,8.62],[.13,8.74],[.11,8.82],[.05,8.88]],12);m.set(M.EMIT,0xffe2b4,.9);m.lathe([[.26,8.50],[.24,8.40],[.15,8.32],[0,8.29]].reverse(),12);m.pop()}
 m.set(M.EMIT,0xffe2b4,.9);m.sphere(0,10.22,0,.27,12);m.light(0,8.2,0,0xffb870,46,.2);m.pop()}
