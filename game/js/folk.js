// Люди: сетки и записанные движения (Microsoft Rocketbox, MIT), скелет, позы рук и ног. Сантиметры, y вверх, лицом к +z.
const {min,max,abs,sqrt,hypot,sin,cos,PI,floor}=Math;
export const BN=['hips','spine','chest','neck','head','armL','foreL','handL','armR','foreR','handR','thighL','shinL','footL','thighR','shinR','footR','clavL','clavR','toeL','toeR','eyeL','eyeR'];
export const NB=43,FN=23;// 23 + пальцы: рука (Л,П) × 5 пальцев × 2 фаланги
// порядок костей в записанных движениях и родители
const CB=[0,1,2,3,4,17,5,6,7,18,8,9,10,11,12,13,14,15,16,19,20],PA=[-1,0,1,2,3,17,5,6,18,8,9,0,11,12,0,14,15,2,2,13,16],ORD=[0,1,2,3,4,17,18,5,6,7,8,9,10,11,12,13,14,15,16,19,20],UP=new Set([1,2,3,4,17,18,5,6,7,8,9,10]);
const ss=(a,b,x)=>{x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x)};
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nrm=a=>{const l=hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],mix3=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];
const m33=(a,b)=>{const o=new Array(9);for(let i=0;i<3;i++)for(let j=0;j<3;j++)o[i*3+j]=a[i*3]*b[j]+a[i*3+1]*b[3+j]+a[i*3+2]*b[6+j];return o},mv=(m,p)=>[m[0]*p[0]+m[1]*p[1]+m[2]*p[2],m[3]*p[0]+m[4]*p[1]+m[5]*p[2],m[6]*p[0]+m[7]*p[1]+m[8]*p[2]],tr=m=>[m[0],m[3],m[6],m[1],m[4],m[7],m[2],m[5],m[8]];
const rot=(x,y,z)=>{const a=cos(x),b=sin(x),c=cos(y),d=sin(y),e=cos(z),f=sin(z);return[c*e+d*b*f,-c*f+d*b*e,d*a,a*f,a*e,-b,-d*e+c*b*f,d*f+c*b*e,c*a]};
const axr=(u,t)=>{const c=cos(t),s=sin(t),k=1-c,[x,y,z]=u;return[c+k*x*x,k*x*y-s*z,k*x*z+s*y,k*x*y+s*z,c+k*y*y,k*y*z-s*x,k*x*z-s*y,k*y*z+s*x,c+k*z*z]};
const swing=(u,v)=>{const c=dot(u,v),w=crs(u,v);if(c<-.9999)return[1,0,0,0,-1,0,0,0,-1];const k=1/(1+c),[x,y,z]=w;return[c+k*x*x,k*x*y-z,k*x*z+y,k*x*y+z,c+k*y*y,k*y*z-x,k*x*z-y,k*y*z+x,c+k*z*z]};
const basis=(d,s)=>{const y=nrm(d),z=nrm(crs(s,y)),x=crs(y,z);return[x[0],y[0],z[0],x[1],y[1],z[1],x[2],y[2],z[2]]};
const ik=(a,t,l1,l2,pole)=>{let d=sub(t,a),L=hypot(...d);const M=(l1+l2)*.997;if(L>M){t=add(a,d,M/L);d=sub(t,a);L=M}L=max(L,abs(l1-l2)+1);const u=nrm(d),c=(l1*l1+L*L-l2*l2)/(2*l1*L),s=sqrt(max(0,1-c*c)),p=nrm(sub(pole,[u[0]*dot(pole,u),u[1]*dot(pole,u),u[2]*dot(pole,u)]));return[add(add(a,u,l1*c),p,l1*s),t]};
// ── распаковка ──
export const SK={},CL={},CH={};
const u16=(b,o,n,c)=>{const N=n*c,r=new Uint16Array(N);for(let k=0;k<c;k++){let v=0;for(let i=0;i<n;i++){const q=o+k*n+i,z=b[q]|b[q+N]<<8;v=v+((z>>1)^-(z&1))&65535;r[i*c+k]=v}}return r};
const u8=(b,o,n,c)=>{const r=new Uint8Array(n*c);for(let k=0;k<c;k++){let v=0;for(let i=0;i<n;i++){v=v+b[o+k*n+i]&255;r[i*c+k]=v}}return r};
export function meshOf(b,m,near){const n=m.n,P=new Int16Array(u16(b,m.p,n,3).buffer),A=u8(b,m.a,n,1),O=u8(b,m.r,n,2),U=u16(b,m.u,n,2),B=u8(b,m.b,n,4),W=u8(b,m.w,n,4),M=near?u8(b,m.m,m.nh,12):null,st=near?36:24,V=new DataView(new ArrayBuffer(n*st));
 for(let i=0;i<n;i++){const o=i*st;for(let k=0;k<3;k++)V.setInt16(o+k*2,P[i*3+k],true);V.setInt16(o+6,A[i]*128,true);let x=(O[i*2]-127)/127,y=(O[i*2+1]-127)/127,z=1-abs(x)-abs(y);if(z<0){const s=(1-abs(y))*(x<0?-1:1),r=(1-abs(x))*(y<0?-1:1);x=s;y=r}const l=127/(hypot(x,y,z)||1);V.setInt8(o+8,x*l);V.setInt8(o+9,y*l);V.setInt8(o+10,z*l);V.setUint16(o+12,U[i*2],true);V.setUint16(o+14,U[i*2+1],true);for(let k=0;k<4;k++){V.setUint8(o+16+k,B[i*4+k]);V.setUint8(o+20+k,W[i*4+k])}if(M&&i<m.nh)for(let k=0;k<12;k++)V.setUint8(o+24+k,M[i*12+k])}
 const nt=m.t[0]+m.t[1]+m.t[2],ix=u16(b,m.i,nt*3,1);odezhda(V,st,n,ix,m.t[0]*3,m.t[1]*3);if(!near)pola(V,st,ix,m.t[0]*3,m.t[1]*3);else if(m===CH.f14?.N)manzh(V,st,n);return{v:V.buffer,st,i:ix,t:m.t}}
// длинный рукав у f14: под манжетой кожа не тянется за большим пальцем, иначе прорывает вязку
function manzh(V,st,n){for(let i=0;i<n;i++){const o=i*st,P=[0,2,4].map(k=>V.getInt16(o+k,true)/128),h=P[0]<0?10:7,a=SK.f.J[h-1],w=SK.f.J[h],d=nrm(sub(w,a)),s=dot(sub(P,w),d);if(abs(P[0])<30||s>6.5)continue;const k=1-ss(2.5,6.5,s);let g=0,j=-1;for(let q=0;q<4;q++){const b=V.getUint8(o+16+q),v=V.getUint8(o+20+q);if(b>=23&&v){const z=Math.round(v*k);g+=z;V.setUint8(o+20+q,v-z)}}if(!g)continue;for(let q=0;q<4;q++)if(V.getUint8(o+20+q)&&V.getUint8(o+16+q)===h)j=q;if(j<0)for(let q=0;q<4;q++)if(!V.getUint8(o+20+q))j=q;V.setUint8(o+16+j,h);V.setUint8(o+20+j,V.getUint8(o+20+j)+g)}}
// у дальней сетки нормали по краю полы смотрят в землю, и низ кофты чернел: берём направление наружных граней
function pola(V,st,ix,a,k){const C=new Map(),I=(i,o)=>V.getInt16(i*st+o,true)/128,B=(i,o)=>V.getInt8(i*st+8+o),K=i=>I(i,0)+' '+I(i,2)+' '+I(i,4);
 for(let i=a;i<a+k;i+=3){const[p,q,r]=[0,1,2].map(j=>[0,2,4].map(o=>I(ix[i+j],o))),u=q.map((v,j)=>v-p[j]),w=r.map((v,j)=>v-p[j]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=hypot(...n);if(!l||p[1]<35||n[1]<-.7*l||n[0]*p[0]+n[2]*(p[2]+1)<0)continue;for(let j=0;j<3;j++){const s=K(ix[i+j]),g=C.get(s)??[0,0,0,0];C.set(s,[g[0]+n[0],g[1]+n[1],g[2]+n[2],g[3]+l])}}
 for(let i=a;i<a+k;i++){const v=ix[i];if(B(v,1)>-50||!B(v,3)||abs(I(v,0))>24)continue;const g=C.get(K(v));if(!g)continue;const l=hypot(g[0],g[1],g[2]);if(l<.5*g[3]||g[1]<-.4*l)continue;for(let j=0;j<3;j++)V.setInt8(v*st+8+j,g[j]/l*127)}}
// чья ткань у вершины: кофта (+1) или низ (−1), пишем в свободный байт у нормали. Остров развёртки достаёт до груди — кофта, спускается к коленям — низ; полоски подола и пояса идут за тем, к чему пришиты
function odezhda(V,st,n,ix,a,k){const p=new Int32Array(n);for(let i=0;i<n;i++)p[i]=i;const f=i=>{while(p[i]!==i)i=p[i]=p[p[i]];return i},I=(i,o)=>V.getInt16(i*st+o,true);for(let i=a;i<a+k;i+=3){p[f(ix[i])]=f(ix[i+1]);p[f(ix[i+1])]=f(ix[i+2])}
 const lo=new Float32Array(n).fill(1e9),hi=new Float32Array(n).fill(-1e9),us=new Set(),hd=new Set(),g=new Int8Array(n),M=new Map(),key=i=>((I(i,0)+32768)*65536+I(i,2)+32768)*65536+I(i,4)+32768;for(let i=0;i<a;i++)hd.add(ix[i]);
 for(let i=a;i<a+k;i++){const v=ix[i],r=f(v),y=I(v,2)/128;us.add(v);lo[r]=min(lo[r],y);hi[r]=max(hi[r],y)}
 for(const v of us){if(p[v]===v)g[v]=hi[v]>112?1:lo[v]<66?-1:0;const q=key(v),s=M.get(q);if(s)s.push(f(v));else M.set(q,[f(v)])}
 for(let t=0;t<3;t++){const S=new Map();for(const v of us){const r=f(v);if(g[r])continue;let c=S.get(r);if(!c)S.set(r,c=[0,0]);for(const o of M.get(key(v)))if(g[o])c[g[o]>0?0:1]++}for(const[r,c]of S)if(c[0]+c[1])g[r]=c[0]>=c[1]?1:-1}
 for(const v of us)if(!hd.has(v))V.setInt8(v*st+11,g[f(v)]*127)}
export function folk(b,J){for(const g in J.sk){const s=J.sk[g],P=[],W=[];for(let i=0;i<NB;i++){P.push(s.J.slice(i*3,i*3+3));W.push(s.W.slice(i*9,i*9+9))}const C={g,J:P,W,Wt:W.map(tr),len:(a,b)=>hypot(...sub(P[a],P[b]))};C.L1=C.len(5,6);C.L2=C.len(6,7);C.G1=C.len(11,12);C.G2=C.len(12,13);C.eye=P[21][1];C.k=C.eye/163.6;C.dz=P[21][2]-7;
  // ось пальцев и сторона, в которую они сгибаются
  C.palm=[1,-1].map((s,h)=>{const w=W[h?10:7],y=[w[1],w[4],w[7]],t=[-s*.7,-.65,0];return dot(y,t)>0?y:y.map(v=>-v)});C.fx=[];for(let h=0;h<2;h++)for(let f=0;f<5;f++)for(let j=0;j<2;j++){const i=FN+h*10+f*2+j,w=W[i],x=[w[0],w[3],w[6]],z=[w[2],w[5],w[8]];const to=f?C.palm[h]:nrm(sub(P[FN+h*10+4],P[FN+h*10]));C.fx.push(dot(crs(z,x),to)>0?z:z.map(v=>-v))}C.hx=[7,10].map(i=>[W[i][0],W[i][3],W[i][6]]);SK[g]=C}
 for(const c of J.cl){const w=21*3+3,a=new Int16Array(u16(b,c.o,c.f,w).buffer);CL[c.n]={...c,a,w}}for(const c of J.ch)CH[c.id]=c}
// ── движение: кадр записи ──
const Q0=new Float32Array(84),Q1=new Float32Array(84);
function sample(c,t,Q,T){const f=((t*c.fps)%c.f+c.f)%c.f,i=floor(f),k=f-i,a=i*c.w,b=((i+1)%c.f)*c.w,A=c.a;for(let j=0;j<21;j++){let x=A[a+j*3]/32767,y=A[a+j*3+1]/32767,z=A[a+j*3+2]/32767,w=sqrt(max(0,1-x*x-y*y-z*z)),X=A[b+j*3]/32767,Y=A[b+j*3+1]/32767,Z=A[b+j*3+2]/32767,Wq=sqrt(max(0,1-X*X-Y*Y-Z*Z));if(x*X+y*Y+z*Z+w*Wq<0){X=-X;Y=-Y;Z=-Z;Wq=-Wq}x+=(X-x)*k;y+=(Y-y)*k;z+=(Z-z)*k;w+=(Wq-w)*k;const l=1/sqrt(x*x+y*y+z*z+w*w);Q[j*4]=x*l;Q[j*4+1]=y*l;Q[j*4+2]=z*l;Q[j*4+3]=w*l}if(T)for(let j=0;j<3;j++)T[j]=(A[a+63+j]*(1-k)+A[b+63+j]*k)/128}
const qm=(Q,o)=>{const x=Q[o],y=Q[o+1],z=Q[o+2],w=Q[o+3];return[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w),2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w),2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]};
const R=new Array(NB),p=new Array(NB),T=[0,0,0];const II=[1,0,0,0,1,0,0,0,1];
// полная расстановка костей от таза; E — добавочные повороты корпуса
function fk(C,E,root){for(const b of ORD){if(b===0)p[0]=root??[T[0],C.J[0][1]*T[1]/(C.g==='f'?92.4:89.6),T[2]];else{const a=PA[b];p[b]=add(p[a],mv(R[a],sub(C.J[b],C.J[a])))}}}
function pose0(C,c,t,c2,t2,E){sample(c,t,Q0,T);if(c2)sample(c2,t2,Q1,null);for(let j=0;j<21;j++){const b=CB[j];R[b]=m33(qm(c2&&UP.has(b)?Q1:Q0,j*4),C.Wt[b])}lean(E)}
function lean(E){if(!E)return;const a=[0,0,0],put=(e,bs)=>{if(e){a[0]+=e[0];a[1]+=e[1];a[2]+=e[2]}if(a[0]||a[1]||a[2]){const m=rot(a[0],a[1],a[2]);for(const b of bs)R[b]=m33(m,R[b])}};put(E.sp,[1]);put(E.ch,[2,17,18,5,6,7,8,9,10]);put(E.nk,[3]);put(E.hd,[4])}
// подошва не проваливается: поправка для каждой записи
const gnd=new Map();function ground(C,c){const k=C.g+c.n;let v=gnd.get(k);if(v===undefined){v=1e9;const n=c.sp?c.f:4;for(let i=0;i<n;i++){pose0(C,c,i*c.f/n/c.fps);fk(C);for(const[f,t]of[[13,19],[16,20]])for(const q of[[C.J[f][0],0,C.J[f][2]-4],[C.J[t][0],0,C.J[t][2]+5]]){const y=p[f][1]+mv(R[f],sub(q,C.J[f]))[1];v=min(v,y)}}gnd.set(k,v)}return v}
// рука тянется к точке
function arm(C,h,tg,pole,palm,back,w,tw=.55,lm=1.5){if(!(w>.002))return;const a=h?8:5,k=h?-1:1;const wr=p[a+2],g=w<1?mix3(wr,tg,w):tg,[el,en]=ik(p[a],g,C.L1,C.L2,w<1?mix3(nrm(sub(p[a+1],mix3(p[a],wr,.5))),nrm(pole),w):pole);
 // плечо чуть поднимается вслед за рукой
 const S0=R[2];const go=(R0,i,from,to)=>{const d=nrm(mv(R0,sub(C.J[i+1],C.J[i])));return m33(swing(d,nrm(sub(to,from))),R0)};R[a]=go(m33(S0,axr(nrm(sub(C.J[a+1],C.J[a])),0)),a,p[a],el);R[a+1]=go(R[a],a+1,el,en);p[a+1]=el;p[a+2]=en;
 if(palm){const u=C.hx[h],b=C.palm[h],B0=basis(u,b.map(v=>-v)),B1=basis(palm,back??[0,1,0]);R[a+2]=m33(B1,tr(B0));
  // часть поворота кисти берёт на себя предплечье
  const F=R[a+1],hx=nrm(sub(en,el)),q=m33(tr(F),R[a+2]),s=nrm(mv(F,C.palm[h])),t=nrm(mv(R[a+2],C.palm[h]));const s1=nrm(sub(s,hx.map(v=>v*dot(s,hx)))),t1=nrm(sub(t,hx.map(v=>v*dot(t,hx))));let an=Math.atan2(dot(crs(s1,t1),hx),dot(s1,t1));an=max(-lm,min(lm,an));R[a+1]=m33(axr(hx,an*tw),F);R[a]=m33(axr(nrm(sub(el,p[a])),an*(lm>2?.5:.12)),R[a])}
 else R[a+2]=m33(R[a+1],II)}
function leg(C,h,tg,pole,w=1,toe=0,yw=0){const a=h?14:11;const g=w<1?mix3(p[a+2],tg,w):tg,[kn,an]=ik(p[a],g,C.G1,C.G2,pole);const sd=(()=>{const f=crs(sub(an,kn),sub(kn,p[a]));if(hypot(...f)<40)return[1,0,0];const n=nrm(f);return n[0]<0?n.map(v=>-v):n})();const seg=(i,A,B)=>m33(basis(sub(B,A),sd),tr(basis(sub(C.J[i+1],C.J[i]),[1,0,0])));R[a]=seg(a,p[a],kn);R[a+1]=seg(a+1,kn,an);p[a+1]=kn;p[a+2]=an;R[a+2]=rot(toe,yw,0);const t=h?20:19;R[t]=R[a+2];p[t]=add(an,mv(R[a+2],sub(C.J[t],C.J[a+2])))}
// запись в общую таблицу костей: сдвиг учитывает точку покоя
function flush(C,out,o){for(let b=0;b<FN;b++){if(b===21||b===22){let m=R[4];if(!o.far&&(o.ex||o.ey))m=m33(m,rot(-(o.ey??0),o.ex??0,0));const q=add(p[4],mv(R[4],sub(C.J[b],C.J[4])));put(out,b,m,q,C.J[b]);continue}put(out,b,R[b],p[b],C.J[b])}
 for(let h=0;h<2;h++){const H=h?10:7,g=(h?o.gR:o.gL)??GR.free;for(let f=0;f<5;f++){const i=FN+h*10+f*2,x=h*10+f*2;if(o.far){put(out,i,R[H],p[H],C.J[H]);put(out,i+1,R[H],p[H],C.J[H]);continue}let m=R[H];if(f===0&&g.op)m=m33(m,axr(C.hx[h],(h?-1:1)*g.op));if(g[f][2])m=m33(m,axr(C.palm[h],(h?1:-1)*g[f][2]));m=m33(m,axr(C.fx[x],g[f][0]));const q=add(p[H],mv(R[H],sub(C.J[i],C.J[H])));put(out,i,m,q,C.J[i]);const q2=add(q,mv(m,sub(C.J[i+1],C.J[i])));put(out,i+1,m33(m,axr(C.fx[x+1],g[f][1])),q2,C.J[i+1])}}}
const put=(o,b,m,q,j)=>{const i=b*12;o[i]=m[0];o[i+1]=m[1];o[i+2]=m[2];o[i+3]=q[0]-(m[0]*j[0]+m[1]*j[1]+m[2]*j[2]);o[i+4]=m[3];o[i+5]=m[4];o[i+6]=m[5];o[i+7]=q[1]-(m[3]*j[0]+m[4]*j[1]+m[5]*j[2]);o[i+8]=m[6];o[i+9]=m[7];o[i+10]=m[8];o[i+11]=q[2]-(m[6]*j[0]+m[7]*j[1]+m[8]*j[2])};
// хваты: большой, указательный … мизинец — сгиб двух фаланг; op — большой палец поперёк ладони
export const GR={free:Object.assign([[.05,.1],[.12,.25],[.18,.3],[.24,.34],[.3,.4]],{op:0}),glass:Object.assign([[.1,.25],[.62,.62],[.68,.68],[.72,.74],[.78,.8]],{op:.75}),thin:Object.assign([[.25,.45],[.95,.95],[1.02,1.05],[1.05,1.1],[1.1,1.15]],{op:.8}),stem:Object.assign([[.3,.55],[.7,.85],[.8,.95],[1.0,1.15],[1.1,1.25]],{op:.8}),cig:Object.assign([[.1,.2],[.16,.22],[.2,.28],[.75,.9],[.9,1.0]],{op:.2}),book:Object.assign([[.0,.1],[.25,.3],[.25,.35],[.3,.35],[.35,.4]],{op:.35}),kn:Object.assign([[.14,-.09,-.38],[-.17,.35,0],[-.12,0,0],[-.19,0,0],[-.51,.09,0]],{op:1.49}),fist:Object.assign([[.4,.6],[1.2,1.4],[1.25,1.45],[1.3,1.5],[1.3,1.5]],{op:.7}),flat:Object.assign([[0,0],[.04,.06],[.05,.08],[.06,.1],[.08,.12]],{op:0})};
const gripFor=k=>!k?GR.free:k==='cig'?GR.cig:k==='phone'?GR.book:k.startsWith('book')?GR.book:/^(wine|white|flute|ny:t_fl)/.test(k)?GR.stem:/^(shot|umb|pysh|kash|ny:t_)/.test(k)?GR.thin:k==='guitar'?GR.fist:GR.glass;
const L_={m:{idle:['m_idle_neutral_01','m_idle_neutral_02','m_idle_neutral_04','m_idle_waiting_01','m_idle_breathe_01'],talk:['m_gestic_talk_neutral_01','m_gestic_talk_relaxed_01','m_gestic_talk_neutral_02','m_gestic_talk_excited_01'],lis:['m_gestic_listen_neutral_01','m_gestic_listen_relaxed_01','m_gestic_laugh_low'],walk:['m_walk_neutral_01','m_walk_neutral_02','m_walk_neutral_03','m_walk_stroll_01','m_walk_cool_01'],sit:['m_sit_chair_idle_neutral_01','m_sit_chair_idle_relaxed_01'],tab:['m_sit_table_idle_neutral_01','m_sit_table_idle_relaxed_01'],dance:['m_dancing_neutral','m_dancing_cool'],clap:['m_claphands_01'],phone:['m_cell_phone_textmessage']},
 f:{idle:['f_idle_neutral_01','f_idle_neutral_02','f_idle_neutral_04','f_idle_waiting_01','f_idle_neutral_01'],talk:['f_gestic_talk_neutral_01','f_gestic_talk_relaxed_01','f_gestic_talk_neutral_02','f_gestic_talk_excited_01'],lis:['f_gestic_listen_neutral_01','f_gestic_listen_relaxed_01','f_gestic_laugh_low'],walk:['f_walk_neutral_01','f_walk_neutral_02','f_walk_neutral_03','f_walk_stroll_01','f_walk_self-assured'],sit:['f_sit_chair_idle_neutral_01','f_sit_chair_idle_relaxed_01'],tab:['f_sit_table_idle_neutral_01','f_sit_table_idle_relaxed_01'],dance:['f_dancing_neutral','f_dancing_cool'],clap:['f_claphands_01'],phone:['f_cell_phone_textmessage']}};
const hh=(a,b)=>{const x=sin(a*127.1+b*311.7)*43758.5453;return x-floor(x)};
const PREV=new WeakMap();
// раскрытая книга в двух руках, хват тот же, что у игрока (ruka.js, book): O — её середина, X Y Z — влево, от страниц к глазам, к верху страницы; s — левая 1, правая −1
const kb=(O,X,Y,Z,s,k)=>{const v=(a,b,c)=>[0,1,2].map(i=>X[i]*a*s+Y[i]*b+Z[i]*c),w=v(17.7,3.2,-8.3);return[[O[0]+w[0]/k,O[1]+w[1]/k,O[2]+w[2]],v(-.695,-.23,.682),v(.315,-.949,0)]};
// t — время, q — фаза человека, o: g пол, hold предмет, h высота сиденья, u ход действия, v скорость, tk говорит, look/tw поворот к собеседнику, far вдали
export function animate(kind,t,q,out,o={}){const C=SK[o.g==='f'?'f':'m'],S=L_[C.g],E={},b=sin(t*1.5+q),b2=sin(t*.7+q*2),sw=sin(t*.45+q*3),sd=floor(q*97)%89;let ls='idle',c2=null,H=0,AB=0,wL=0,wR=0,hL,hR,eL,eR,pL,pR,bL,bR,fL,fR,kL,kR,yL,yR,rate=1,hp=[0,0,0];const pickc=(l,k=0)=>CL[S[l][floor(hh(sd,k)*S[l].length)]];
 const hold=o.hold,talk=o.tk>.4;o.gR=gripFor(hold);o.gL=hold?.startsWith('book')||hold==='guitar'?gripFor(hold):GR.free;o.kn=0;const bk=hold?.startsWith('book');
 const carry=()=>{if(bk)return odna(0);wR=1;hR=[-17+sw,112+b*.5,27];pR=[.45,-.05,.85];bR=[-.55,.75,.05]},book=(y,z,h,rx=-.72)=>{const O=[0,y+6+b*.4,z+7.5],c=cos(rx),n=sin(rx),A=[[1,0,0],[0,c,n],[0,-n,c]];wL=wR=1;[hL,pL,bL]=kb(O,...A,1,C.k);[hR,pR,bR]=kb(O,...A,-1,C.k);o.gL=o.gR=GR.kn;o.kn=2;E.nk=[.12,0,0];E.hd=[h+b2*.03,sw*.1,0]},
  // книга раскрыта на левой ладони; правая опущена или держит край страницы
  odna=(m,y=121)=>{wL=1;hL=[10,y+b*.4,29];pL=nrm([-.25,.5,.83]);bL=[.15,-.83,.54];eL=[.75,-.65,-.1];o.gL=GR.book;o.gR=GR.free;o.kn=1;E.nk=[.13,.04,0];E.hd=[.2+b2*.03,.07+sw*.08,0];if(m){const f=pL,d=dot(bL,f),n=nrm(bL.map((v,i)=>f[i]*d-v)),O=hL.map((v,i)=>v+(f[i]*9+n[i]*1.9)/(i<2?C.k:1));wR=1;[hR,pR,bR]=kb(O,crs(n,f),n,f,-1,C.k);o.gR=GR.kn}},
  // стоит с книгой: у каждого своя поза (vr), время от времени поднимает глаза на того, кто читает вслух
  chtec=()=>{const v=o.vr??floor(hh(sd,9)*4),u=ss(.55,.85,sin(t*.29+q*5));if(v===0)book(118,27,.2);else if(v===2)book(107,24,-.02,-.5);else odna(v===3);E.hd[0]-=v===2?0:u*.26};
 switch(kind){
 // У ринга поза задаётся работой ног и корпуса, а не клипом стоящего прохожего.
 case'boxing':{
  const {jab=0,cross=0,cover=0,slip=0,duck=0,recoil=0,hook=0,nod=0,lf,rf,rest=0}=o.box??{};
  const hit=max(0,jab,cross),beat=sin(t*6.4+q),dip=-9+1.6*beat-9*duck-3*cover-3*hit+4*rest;
  const weight=sin(t*3.2+q)*2.5;
  hp=[weight+slip*4,dip,2+hit*7+duck*2-recoil*6];
  fL=lf??[16,0,20];fR=rf??[-16,0,-18];
  kL=.055*fL[1];kR=.055*fR[1]+.17*cross;
  fL=[fL[0],C.J[13][1]+fL[1]+kL*12,fL[2]];
  fR=[fR[0],C.J[16][1]+fR[1]+kR*12,fR[2]];
  yL=.045-.24*jab;yR=-.55+.53*cross;
  const turn=-.32-.33*jab+.78*cross,lean=.125+.1*hit+.21*duck-.24*recoil;
  E.sp=[lean,turn*.55,-.235*slip];E.ch=[.048,turn*.45,-.08*slip];
  E.nk=[-.06,-turn*.55,.08*slip];E.hd=[.088-lean*.55+nod*.29,-turn*.42,.095*slip];
  AB=1;wL=wR=1;o.gL=o.gR=GR.fist;
  // Свободная рука остаётся возле щеки. На боковом локоть выходит наружу.
  const x=hp[0]+slip*9,z=hp[2]+lean*35,y=144+dip-17*rest;
  hL=[x*(1-jab)+14-jab*11-cover*6+hook*jab*14,y+jab*10+cover*13+cross*5,z+26+42*jab-6*cover-7*hook*jab];
  hR=[x*(1-cross)-14+cross*11+cover*6-hook*cross*14,y+3+cross*9+cover*12+jab*4,z+18+49*cross-6*cover-7*hook*cross];
  pL=[-.18-hook*jab*.53,.82*(1-jab),.55+jab*.48];pR=[.17+hook*cross*.53,.85*(1-cross),.49+cross*.54];
  eL=[.29+hook*jab,-1+hook*jab*.94,-.22];eR=[-.32-hook*cross,-1+hook*cross*.94,-.24];
  bL=[.97,jab,.03];bR=[-.97,cross,.03];break
 }
 // Поймать снежок обеими ладонями, подбросить обратно.
 case'catchSnow':{
  const {lift=0,throwing=0}=o.snow??{};
  E.sp=[.08+.18*lift-.15*throwing,0,0];E.hd=[-.21*throwing+.09*lift,.1*sw,0];
  hp=[2*sw,-4-10*lift,0];fL=[14,C.J[13][1],9];fR=[-15,C.J[16][1],-6];
  const y=114+24*lift+50*throwing,z=38-12*lift+8*throwing;
  wL=wR=1;hL=[12,y,z];hR=[-12,y,z];pL=[-.4,.3,1];pR=[.4,.3,1];bL=[.6,-1,.1];bR=[-.6,-1,.1];break
 }
 case'walk':ls='walk';if(hold)carry();break;
 case'film':{const g=b*.4,s=sw*.6;wR=1;hR=[-9+s,146+g,37];pR=[.72,.62,.12];bR=[-.25,0,.95];eR=[-.7,-.75,-.1];o.gR=GR.book;if(q>10){wL=1;hL=[9+s,146+g,37];pL=[-.72,.62,.12];bL=[.25,0,.95];eL=[.7,-.75,-.1];o.gL=GR.book}E.hd=[-.05,0,0];break}// снимает на телефон
 case'phone':if(hold==='phone'||!hold){ls='phone';E.hd=[.06,0,0]}else carry();break;
 case'read':if((o.vr??floor(hh(sd,9)*4))===1)odna(0);else book(118,27,.2);break;
 case'recite':{const g=sin(t*1.1+q),g2=sin(t*2.3+q);if(bk)odna(0,123);else{wL=1;hL=[12,122,28];pL=[-.2,.45,.8];bL=[.7,-.6,.2]}E.nk=[0,0,0];wR=.9;hR=[-33+g2*5,126+g*20,27+g2*8];pR=[-.25,.5+g*.4,.7];bR=[-.35,-.75,.45];E.ch=[-.03+g*.04,g2*.07,0];E.hd=[-.06+g*.1,.1*g2,0];o.gR=GR.flat;break}
 case'talk':{const s=floor(t/9.3+q*.37),me=(s+(sd&1))%2;ls=me?'talk':'lis';c2=null;if(hold)carry();o.seg=s;break}
 case'drink':{const c=(t*.13+q*.37)%1,u=c<.12?ss(0,.06,c)*ss(.12,.08,c):0;wR=1;hR=[-15+u*9,111+u*40,27-u*6];pR=[.45-.1*u,-.05+.5*u,.85];bR=[-.5,.75,0.05];E.hd=[-.2*u,.15*sw*(1-u),0];break}
 case'dance':ls='dance';if(hold){wR=1;hR=[-20,118,26];pR=[.45,-.05,.85];bR=[-.55,.75,.05]}break;
 case'sway':ls='dance';if(hold)carry();break;
 // кораблик: микрофон у рта; багор в двух руках; помахать
 case'mic':{const g=sin(t*1.3+q),g2=sin(t*.47+q*2);wR=1;hR=[-6,140.5,19];pR=[.72,.2,.62];bR=[-.55,.8,.1];wL=.85;hL=[33+g*6,113+g2*13,29+g*4];pL=[-.15,.55,.8];bL=[.85,-.1,.4];E.hd=[0,g2*.2,0];o.gR=GR.fist;o.gL=GR.flat;break}
 case'hook':{const g=sin(t*1.9);E.sp=[.17,0,0];E.ch=[.12,0,0];E.hd=[.05,0,0];wL=wR=1;hR=[-15,137+g,5];hL=[5,111+g*2,31];pR=[.8,.1,-.5];bR=[.15,.8,.6];pL=[-.8,0,.5];bL=[.2,.8,.6];o.gR=o.gL=GR.fist;break}
 case'wave':{const w=sin(t*8.5+q);wR=1;hR=[-33+w*7,171+w*2,12];pR=[w*.32,1,.05];bR=[0,.05,-1];eR=[-.9,-.5,-.1];E.hd=[-.04,0,0];o.gR=GR.flat;break}
 case'dj':{const bt=t*(o.bpm??110)/60*PI,s=sin(bt),c=sin(t*.8+q),n=abs(sin(bt*.5));E.sp=[.1,0,0];E.ch=[.08,c*.1,0];E.nk=[.1+n*.07,0,0];E.hd=[.1+n*.05,c*.3,0];hp=[c*2,-n*1.2,0];const up=c>.55;wL=wR=1;hL=up?[13,161,2]:[28,102,38+s];pL=up?[-.1,1,.1]:[-.1,-.2,1];bL=up?[1,0,.2]:[0,1,.2];eL=up?[.9,-.4,.4]:[.6,-.5,-.5];hR=[-20+c*10,104,38+sin(t*3+q)*2];pR=[.1,-.2,1];bR=[0,1,.2];o.gR=o.gL=GR.flat;break}
 case'bar':{const g=sin(t*1.9+q),c=sin(t*.6+q);E.sp=[.06,0,0];E.ch=[.05,c*.1,0];E.nk=[.1,0,0];E.hd=[.12-.1*max(0,c),c*.25,0];wL=wR=1;hL=[11,112,30];pL=[-.6,.2,.6];bL=[.5,.2,.3];hR=[-8+g*3.5,114+cos(t*1.9+q)*2.5,31];pR=[.6,.1,.5];bR=[-.3,.8,0];o.gL=GR.glass;o.gR=GR.fist;break}
 case'serve':{const u=ss(0,.35,o.u??1);E.sp=[.1*u,0,0];E.ch=[.08*u,0,0];wL=wR=1;hR=[-13+u*6,109+u*10,29+u*22];pR=[.1,-.05,1];bR=[-.4,.8,0];hL=[19,108,29];pL=[-.3,-.15,.9];bL=[0,1,.2];o.gR=GR.glass;o.gL=GR.flat;break}
 case'sit':case'sitdrink':case'sitread':case'sittalk':case'sitcheers':case'sitdrive':case'sitmic':case'sitclap':{H=(o.h??.46)*100;ls=H>60?'tab':'sit';
   if(kind==='sitdrink'){const c=(t*.12+q*.41)%1,u=c<.13?ss(0,.06,c)*ss(.13,.08,c):0,y=H>60?47:39;wR=1;hR=[-14+u*8,87.5+y+u*(H>60?28:36),36-u*9];pR=[.45,-.05+.55*u,.85];bR=[-.5,.75,.05];E.hd=[-.22*u,sw*.2*(1-u),0]}
   else if(kind==='sitread'){book(127,31,.2)}
   else if(kind==='sitclap')c2=pickc('clap');
   // микрофон в правой, раскрытая книга в левой; u — от «на коленях» до «читает», глаза иногда поднимает к слушателям
   else if(kind==='sitmic'){const u=o.u??0,L=(a,b)=>a.map((v,i)=>v+(b[i]-v)*u),up=ss(.62,.9,sin(t*.83+q)),g=b*.35;o.kw=[1,1];hR=L([-15,105,33],[-5.4,144+g,19.5]);pR=L([.45,-.30,.84],[.80,-.02,.60]);bR=L([-.45,.80,.40],[-.51,.52,.69]);eR=L([-.7,-.6,-.4],[-.75,-.65,-.1]);hL=L([12,108,32],[11,121+g,31]);pL=L([-.45,.25,.86],[-.30,.55,.78]);bL=L([.35,-.80,.48],[.40,-.68,.61]);eL=[.75,-.65,-.1];o.gR=GR.fist;o.gL=GR.book;E.sp=[.05+.03*u,0,0];E.nk=[.27+.05*u,0,0];E.hd=[-.19+u*(.17-.50*up)+b2*.02,sw*.14*(1-u)+u*up*.22*sin(t*.19+q),0]}
   else if(kind==='sitdrive'){AB=1;/* руки на баранке: от машины, а не от груди */o.kw=[1,1];hL=[18.7,96.9,29.1];hR=[-18.7,96.9,29.1];pL=[-.28,.42,.86];pR=[.28,.42,.86];bL=[.55,.70,-.45];bR=[-.55,.70,-.45];eL=[.75,-.65,-.1];eR=[-.75,-.65,-.1];o.gL=o.gR=GR.fist;E.hd=[-.02,sw*.08,0]}
   else if(kind==='sitcheers'){const u=o.u??1;wR=1;hR=[-9,130+u*20,33+u*13];pR=[.25,.1,.95];bR=[-.5,.75,.05]}
   else if(kind==='sittalk'){const s=floor(t/9.3+q*.37);if((s+(sd&1))%2){c2=pickc('talk',s)}if(hold){wR=1;hR=[-15,H>60?131:122,34];pR=[.45,-.05,.85];bR=[-.5,.75,.05]}}
   break}
 case'curb':case'curbread':H=18;ls='sit';E.sp=[.16+b*.008,0,0];E.ch=[.16,sw*.08,0];E.nk=[-.1,0,0];E.hd=[-.12+b2*.03,sw*.4,0];fL=[12,-5,43];fR=[-14,-5,49];if(kind==='curbread'){book(131,34,.12);E.sp=[.12,0,0];E.ch=[.14,0,0]}else if(!hold){wL=wR=1;hL=[7,117,40];pL=[-.6,-.4,.7];bL=[.3,.9,.2];hR=[-7,119,42];pR=[.6,-.3,.75];bR=[-.3,.9,.1]}else carry();break;
 case'clap':ls='clap';break;
 // на траве: колени кверху, руки на коленях, стакан или книга; верхом — на льве; лёжа — руки под голову
 case'lawn':case'lawndrink':case'lawnread':H=11;ls='sit';E.sp=[.10+b*.008,0,0];E.ch=[.14,sw*.10,0];E.nk=[-.08,0,0];E.hd=[-.16+b2*.03,sw*.35,0];fL=[13+sd%4,8,45+sd%7];fR=[-15+sd%3,8,52-sd%9];if(kind==='lawnread'){book(129,33,.10);E.sp=[.14,0,0]}else if(kind==='lawndrink'){const c=(t*.12+q*.41)%1,u=c<.13?ss(0,.06,c)*ss(.13,.08,c):0;wR=1;hR=[-17+u*11,112+u*37,36-u*8];pR=[.45-.1*u,-.05+.5*u,.85];bR=[-.5,.75,.05];E.hd=[-.16-.14*u,.2*sw*(1-u),0];wL=1;hL=[13,113,41];pL=[-.4,-.6,.6];bL=[.3,.9,.2]}else if(hold)carry();else{wL=wR=1;hL=[8,114,43];pL=[-.6,-.4,.7];bL=[.3,.9,.2];hR=[-8,116,45];pR=[.6,-.3,.75];bR=[-.3,.9,.1]}break;
 case'astride':H=50;ls='sit';fL=[29,2,4];fR=[-29,2,6];E.sp=[.04+b*.008,0,0];E.nk=[-.04,0,0];E.hd=[-.08+b2*.02,sw*.2,0];wL=wR=1;hL=[-13,121,23];pL=[-.9,.1,.3];bL=[.1,.9,.3];hR=[13,126,25];pR=[.9,.1,.3];bR=[-.1,.9,.3];break;
 case'lie':ls='idle';wL=wR=1;hL=[9,166,-10];hR=[-9,166,-10];eL=[1,.25,-.1];eR=[-1,.25,-.1];pL=[-.3,.2,.9];pR=[.3,.2,.9];bL=[-.8,.5,0];bR=[.8,.5,0];E.hd=[.10+b2*.03,sw*.3,0];fL=[6,8,4];fR=[-3,10,13];break;
 case'smoke':{const c=(t*.11+q*.3)%1,u=c<.16?ss(0,.06,c)*ss(.16,.1,c):0;wR=1;hR=[-21+u*14.5,102+u*50,18+u*1.5];pR=[.35*u+.1,-.9+u*1.75,.6];bR=[-.95,-.05,.35];E.hd=[-.02,sw*.2*(1-u),0];o.gR=GR.cig;break}
 case'guitar':{const s=sin(t*6.2+q),c=sin(t*.9);wL=wR=1;hL=[38,126+c*3,25];pL=[-.5,.4,.3];bL=[.6,.2,-.6];hR=[-9+s*1.2,105+s*4.5,23];pR=[.75,-.55,.2];bR=[-.2,.4,.8];E.nk=[.08,0,0];E.hd=[.05+abs(sin(t*3.1))*.05,.25*sw,.05];E.ch=[.02,.06*sin(t*1.55),0];o.gL=GR.fist;o.gR=GR.free;break}
 case'cheers':{const u=o.u??1;wR=1;hR=[-10,113+u*26,31+u*16];pR=[.25,.1,.95];bR=[-.5,.75,.05];break}
 case'cry':{const g=abs(sin(t*4.3+q))*.03+abs(sin(t*1.1))*.03;E.sp=[.12,0,0];E.ch=[.14+g,0,0];E.nk=[.16,0,0];E.hd=[.24+g,sw*.05,0];wR=1;hR=[-5,157+g*20,13];pR=[.5,.8,.1];bR=[-.35,.1,.95];eR=[-.6,-.8,.1];o.gR=GR.flat;if(o.hug){wL=1;hL=[34,128,26];pL=[.2,-.2,.9];bL=[.2,.95,.1]}break}
 // у Невы: вздрогнуть, глянуть на запястье, держать часы на ладони, показать рукой вдаль
 case'duck':E.sp=[.16,0,0];E.ch=[.14,0,0];E.nk=[.12,0,0];E.hd=[.16,0,0];wL=wR=.75;hL=[15,118,20];hR=[-15,118,20];pL=[-.3,.6,.7];pR=[.3,.6,.7];bL=[.7,.2,.6];bR=[-.7,.2,.6];break;
 case'clock':if(hold)carry();wL=1;hL=[13,127+b*.4,27];pL=[-.96,.02,.22];bL=[.1,.86,-.5];eL=[.8,-.5,-.1];E.nk=[.14,.06,0];E.hd=[.26+b2*.02,.14,0];break;
 case'watch':wR=1;o.kw=[0,1];hR=[-10,117+b*.4,29];pR=[.5,.08,.86];bR=[.05,-1,.12];eR=[-.6,-.75,-.3];o.gR=GR.book;E.nk=[.14,-.02,0];E.hd=[.27+b2*.02,-.1,0];break;
 case'show':wR=1;o.kw=[0,1];hR=[-10,121+b*.4,39];pR=[.25,.12,.96];bR=[.05,-1,.1];eR=[-.6,-.75,-.3];o.gR=GR.book;E.nk=[.08,-.02,0];E.hd=[.12+b2*.02,-.04,0];break;
 case'tsar':o.kw=[1,1];hL=[27,103,4];pL=[-.72,-.38,.55];bL=[.45,.80,.40];eL=[1,-.05,-.45];hR=[-36+sw*.6,109,21];pR=[.22,-.50,.82];bR=[-.22,.82,.52];eR=[-.8,-.5,-.35];o.gR=GR.fist;E.sp=[-.03,0,0];E.ch=[-.05,sw*.03,0];E.nk=[-.02,0,0];E.hd=[-.05,sw*.12,0];break;
 case'snap':o.kw=[1,1];hL=[8.5,149,34];hR=[-8.5,149,34];pL=[-.38,.88,.25];pR=[.38,.88,.25];bL=[.88,.12,.42];bR=[-.88,.12,.42];eL=[.55,-.85,0];eR=[-.55,-.85,0];o.gL=o.gR=GR.glass;E.hd=[.01,0,sw*.05];break;
 case'nev':o.kw=[1,1];hL=[5,105+b*.3,26];hR=[-5,108+b*.3,26.5];pL=[-.9,-.15,.4];pR=[.9,-.1,.4];bL=[.45,.1,.9];bR=[-.45,.1,.9];eL=[.8,-.6,-.3];eR=[-.8,-.6,-.3];o.gL=o.gR=GR.fist;E.hd=[.02,sw*.12,sw*.05];break;
 case'zhen':o.kw=[1,1];hL=[45,114,-17];pL=[.96,-.12,.12];bL=[.1,.1,-1];eL=[.6,-.7,-.4];hR=[-17+sw,112+b*.5,27];pR=[.45,-.05,.85];bR=[-.55,.75,.05];o.gL=GR.flat;E.hd=[0,sw*.15,0];break;
 case'kiss':{o.kw=[1,1];o.look=o.tw=o.tk=0;const z=sin(t*.9+q)*.02;if(C.g==='f'){hL=[16,148,35];hR=[-16,149,35];pL=[-.45,.3,.85];pR=[.45,.3,.85];bL=[.2,.95,.15];bR=[-.2,.95,.15];eL=[.7,-.7,0];eR=[-.7,-.7,0];E.sp=[.05,0,0];E.nk=[-.14,0,0];E.hd=[-.27+z+(o.kp??0),0,.26]}else{hL=[16,115,40];hR=[-16,117,40];pL=[-.75,.05,.65];pR=[.75,.05,.65];bL=[.55,.1,.8];bR=[-.55,.1,.8];eL=[.8,-.5,0];eR=[-.8,-.5,0];E.sp=[.08,0,0];E.ch=[.05,0,0];E.nk=[.12,0,0];E.hd=[.17+z+(o.kp??0),0,.26]}break}
 case'lit':{const u=o.lu??0,mx=(a,b)=>a.map((v,i)=>v+(b[i]-v)*u);o.kw=[0,1];hR=o.tg??[-17,112,27];pR=mx([.45,-.05,.85],[.35,-.85,.35]);bR=mx([-.55,.75,.05],[-.85,.1,.45]);eR=mx([-.55,-.6,-.7],[-.9,.1,-.3]);o.gR=GR.glass;E.nk=[.08*u,0,0];E.hd=[.16*u,0,0];break}
 case'foto':o.kw=[1,1];hL=[5,150,28];pL=[-.35,.45,.82];bL=[.35,-.85,.35];eL=[.35,-.95,0];hR=[-14,154,17];pR=[.4,.4,.82];bR=[-.9,.25,.1];eR=[-.55,-.8,-.2];o.gL=o.gR=GR.glass;E.sp=[.05,0,0];E.nk=[.05,0,0];E.hd=[.04,0,sw*.04];break;
 case'mega':{const a=t*2.4+q,s=sin(a);o.kw=[1,1];hR=[-7,150.5+b*.3,19];pR=[.42,.06,.9];bR=[-.88,.1,.42];eR=[-.75,-.65,-.15];hL=[31+11*s,124+8*cos(a),31];pL=[.05+.55*s,.30,.85];bL=[.25,-.85,.3];eL=[.8,-.6,-.2];o.gL=GR.flat;E.ch=[-.03,0,0];E.hd=[-.05,sw*.05,0];break}
 case'point':wR=1;o.kw=[0,1];hR=[-17+sw,146,60];pR=[.02,.08,1];bR=[-.25,1,0];eR=[-.7,-.7,-.1];o.gR=GR.point;E.nk=[-.02,0,0];E.hd=[-.05,-.06,0];break;
 default:if(kind==='stand'&&bk)chtec();else if(hold&&kind==='stand')carry()}
 if(talk&&!/read|guitar|walk|smoke|cry|curb/.test(kind)){if(H)c2=pickc('talk',7);else ls='talk';if(!hold&&!/bar|dj|serve/.test(kind))wR=wL=0;if(/bar/.test(kind)){wR=wL=0}}
 if(o.kw){[wL,wR]=o.kw;o.kw=0}// рука занята делом и во время разговора
 if(o.up&&(E.hd||E.nk)){const u=1-o.up;if(E.hd)E.hd=[E.hd[0]*u-.02*o.up,E.hd[1]*u,0];if(E.nk)E.nk=E.nk.map(v=>v*u)}
 if(o.tw){E.sp=add(E.sp??[0,0,0],[0,o.tw*.35,0]);E.ch=add(E.ch??[0,0,0],[0,o.tw*.55,0])}
 if(o.look){E.nk=add(E.nk??[0,0,0],[0,o.look*.32,0]);E.hd=add(E.hd??[0,0,0],[0,o.look*.55,0])}
 if(o.tk){const n=sin(t*5.1+q*2);E.hd=add(E.hd??[0,0,0],[n*.02*o.tk,0,sin(t*2.7+q)*.03*o.tk])}
 let c=pickc(ls,ls==='talk'||ls==='lis'?o.seg??floor(t/9.3):ls==='idle'?floor(t/31+q):0);let ct=t+q*3.7;if(ls==='walk'){const sp=(o.v??1.1)*100/((o.sc??1)*c.sp);ct=t*sp+q}else if(c.f/c.fps<4)ct*=.7;
 const bout=kind==='boxing';
 let y=C.J[0][1];
 if(bout){for(let j=0;j<21;j++)R[j]=II;lean(E)}
 else{pose0(C,c,ct,c2,t+q*2.3,E);y=y*T[1]/(C.g==='f'?92.4:89.6)-ground(C,c)}
 // сидим: таз на высоте сиденья, ноги достают до пола или подножки
 let root=bout?[hp[0],y+hp[1],hp[2]]:[T[0]+hp[0],y+hp[1],T[2]+hp[2]];let D=0;if(H){D=H-48;root=[0,y+D,-3];}fk(C,E,root);
 if(H&&abs(D)>2||fL){const st=H>60?(o.fr??30):0,z=H>60?-6:0;const l=fL??[p[13][0],C.J[13][1]+st,max(16,p[13][2])+z],r=fR??[p[16][0],C.J[16][1]+st,max(14,p[16][2])+z-3];leg(C,0,l,[.2,1,.8],1,kL??0,yL??.15);leg(C,1,r,[-.2,1,.8],1,kR??0,yR??-.15)}
 // руки: цели заданы для стоящего тела, дальше их ведёт грудная клетка
 if(wL||wR){const M=AB?[1,0,0,0,1,0,0,0,1]:R[2],ch=C.J[2],w=(a,b)=>AB?a:add(p[2],mv(M,sub([a[0]*C.k,a[1]*C.k,a[2]+C.dz+b],ch)));const dz=0;if(wL)arm(C,0,w(hL,dz),mv(M,eL??[.55,-.6,-.7]),pL&&mv(M,pL),bL&&mv(M,bL),wL);if(wR)arm(C,1,w(hR,dz),mv(M,eR??[-.55,-.6,-.7]),pR&&mv(M,pR),bR&&mv(M,bR),wR)}
 flush(C,out,o);
 // лежим на спине: всё тело поворачиваем назад вокруг таза
 if(kind==='lie')for(let i=0;i<NB*12;i+=12)for(let k=0;k<4;k++){const y=out[i+4+k],z=out[i+8+k];out[i+4+k]=z+(k>2?14:0);out[i+8+k]=(k>2?92:0)-y}
 // смена движения — плавно
 const key=bout?kind:kind+c.n+(c2?.n??'');let P=PREV.get(out);if(!P){P={key,t:-9,a:null,last:new Float32Array(NB*12),lt:t};PREV.set(out,P)}else if(P.key!==key){P.key=key;if(t-P.lt<.6){P.a=P.last.slice();P.t=t}}
 if(P.a){const k=ss(0,.38,t-P.t);if(k>=1)P.a=null;else for(let i=0;i<out.length;i++)out[i]=P.a[i]+(out[i]-P.a[i])*k}P.last.set(out);P.lt=t;return out}
// руки игрока: цели прямо в сантиметрах тела
export function armsPose(g,P,out,o={}){const C=SK[g==='f'?'f':'m'];for(let b=0;b<21;b++)R[b]=II;fk(C,null,C.J[0]);const dn=[[34,70,0],[-34,70,0]];/* не достаёт — плечо подаётся за рукой, кисть остаётся на вещи */for(const[a,t]of[[5,P.hL],[8,P.hR]])if(t){const d=sub(t,p[a]),l=hypot(...d),e=l-(C.L1+C.L2)*.975;if(e>0)p[a]=add(p[a],d,e/l)}arm(C,0,P.hL??dn[0],P.eL??[.9,-.8,-.1],P.pL,P.bL,1,1,3.2);arm(C,1,P.hR??dn[1],P.eR??[-.9,-.8,-.1],P.pR,P.bR,1,1,3.2);/* рукав поворачивается вместе с кистью, иначе запястье прорывает манжету */flush(C,out,o);return out}
const tp=(m,o,q)=>[m[o]*q[0]+m[o+1]*q[1]+m[o+2]*q[2]+m[o+3],m[o+4]*q[0]+m[o+5]*q[1]+m[o+6]*q[2]+m[o+7],m[o+8]*q[0]+m[o+9]*q[1]+m[o+10]*q[2]+m[o+11]];
// точка в ладони (d — насколько от ладони, для толщины предмета), кончики пальцев для сигареты
export function handPt(out,g,right=1,d=3.6,l=8.6){const C=SK[g==='f'?'f':'m'],h=right?1:0,H=right?10:7;return tp(out,H*12,add(add(C.J[H],C.hx[h],l),C.palm[h],d))}
// предмет в одной руке: стержень в кулаке (ось y — к большому пальцу) или раскрытая книга на ладони (y — к читателю, z — верх страницы); book=2 — книга в двух руках, место берём от правой кисти
export function gripM(out,g,right=1,book=0){const C=SK[g==='f'?'f':'m'],h=right?1:0,o=(right?10:7)*12,M=[out[o],out[o+1],out[o+2],out[o+4],out[o+5],out[o+6],out[o+8],out[o+9],out[o+10]],f=nrm(mv(M,C.hx[h])),n=nrm(mv(M,C.palm[h])),t=nrm(right?crs(f,n):crs(n,f));if(book===2){const X=(a,b,c)=>[0,1,2].map(i=>f[i]*a+n[i]*b+t[i]*c),x=X(.695,.315,-.647),y=X(-.23,.949,.215),z=X(.682,0,.732),w=handPt(out,g,1,0,0);return{x,y,z,p:w.map((v,i)=>v+x[i]*17.7-y[i]*3.2+z[i]*8.3)}}const y=book?n:t,z=book?f:n;return{x:crs(y,z),y,z,p:handPt(out,g,right,book?1.9:2.8,book?9:7.4)}}
export function fingerPt(out,g,right=1){const C=SK[g==='f'?'f':'m'],i=FN+(right?10:0);const a=tp(out,(i+3)*12,C.J[i+3]),b=tp(out,(i+5)*12,C.J[i+5]),c=C.palm[right?1:0];return[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2]}
export function headM(out,g){const C=SK[g==='f'?'f':'m'],e=C.J[21];return{m:out.subarray(48,60),p:tp(out,48,[0,e[1]-.1,e[2]-6.45])}}
// телосложение: w — худоба корпуса и конечностей, h — размер головы по осям; кости растягиваются поперёк себя, рост задаёт sc
const DG=(x,y,z)=>[x,0,0,0,y,0,0,0,z],AX=(a,w)=>{const k=1-w;return[w+k*a[0]*a[0],k*a[0]*a[1],k*a[0]*a[2],k*a[1]*a[0],w+k*a[1]*a[1],k*a[1]*a[2],k*a[2]*a[0],k*a[2]*a[1],w+k*a[2]*a[2]]};
export function figure(out,g,w,h){const C=SK[g==='f'?'f':'m'],J=C.J;
 const S=(b,A,c)=>{const i=b*12,m=[out[i],out[i+1],out[i+2],out[i+4],out[i+5],out[i+6],out[i+8],out[i+9],out[i+10]],n=m33(m,A),d=mv(m,sub(c,mv(A,c)));for(let r=0;r<3;r++){for(let k=0;k<3;k++)out[i+r*4+k]=n[r*3+k];out[i+r*4+3]+=d[r]}},mvT=(b,d)=>{for(let r=0;r<3;r++)out[b*12+r*4+3]+=d[r]};
 const ax=(a,b)=>AX(nrm(sub(J[b],J[a])),w),T=DG(w,1,w),hd=tp(out,48,J[21]),he=tp(out,48,J[22]),sh=[tp(out,17*12,J[5]),tp(out,18*12,J[8])];
 for(const b of[0,1,2])S(b,T,[0,J[b][1],J[b][2]]);S(3,DG(w*.5+.5,1,w*.5+.5),J[3]);for(const b of[17,18])S(b,T,[0,J[2][1],J[2][2]]);
 for(let k=0;k<2;k++){const u=k?8:5,d=sub(tp(out,(17+k)*12,J[u]),sh[k]);S(u,ax(u,u+1),J[u]);S(u+1,ax(u+1,u+2),J[u+1]);for(const b of[u,u+1,u+2])mvT(b,d);for(let f=0;f<10;f++)mvT(FN+k*10+f,d);const l=k?14:11;S(l,ax(l,l+1),J[l]);S(l+1,ax(l+1,l+2),J[l+1])}
 S(4,DG(...h),J[4]);mvT(21,sub(tp(out,48,J[21]),hd));mvT(22,sub(tp(out,48,J[22]),he));return out}
export const eyeH=g=>(SK[g==='f'?'f':'m']?.eye??165);
