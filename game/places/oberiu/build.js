// Музей ОБЭРИУ: квартира 14 в доме 37 по Съезжинской. Размеры сняты со схемы музея, снимков залов и уличных панорам.
// Чертёж: X вдоль фасада на восток, Z во двор, ноль — середина фасада; от карты он повёрнут на 0,843° (функция T).
const {PI,sin,cos,min,max,abs,round,floor,ceil,atan2,hypot,sqrt}=Math;
const AL=.843*PI/180,CA=cos(AL),SA=sin(AL),FL=12.1,HC=3.55;
export const T=(X,Z)=>[X*CA-Z*SA,X*SA+Z*CA],D=d=>d+.843;
// ── цвет и шум ──
const hx=c=>typeof c==='number'?[(c>>16&255)/255,(c>>8&255)/255,(c&255)/255]:c;
const mx=(a,b,t)=>{a=hx(a);b=hx(b);return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]};
const sh=(c,k)=>k<0?mx(c,[0,0,0],-k):mx(c,[1,1,1],k),lerp=(a,b,t)=>a+(b-a)*t;
const h2=(i,j)=>{let h=Math.imul(i,374761393)+Math.imul(j,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const vn=(x,y)=>{const i=floor(x),j=floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const a=h2(i,j),b=h2(i+1,j),c=h2(i,j+1),d=h2(i+1,j+1);return a+(b-a)*u+(c-a+(a-b-c+d)*u)*v};
const fb=(x,y,n=4)=>{let s=0,a=.5,w=0;for(let k=0;k<n;k++){s+=a*vn(x,y);w+=a;x=x*2.03+17.1;y=y*2.03+9.7;a*=.5}return s/w};
const ss=(a,b,x)=>{const t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
const rnd=s=>{let k=s*7919|0;return()=>h2(k++,s*31+7|0)};
// ── комнаты чертежа: углы по часовой стрелке, первая стена северная ──
const rect=(x0,z0,x1,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];
// стулья вечера у печи: [X, Z, куда лицом]; первый — для того, кто читает
export const VECHER=[[-11.42,6.34,306],[-10.98,4.98,292],[-14.95,6.30,91],[-14.95,5.50,103],[-14.92,4.70,115],[-14.85,3.90,125],[-12.72,4.32,147],[-11.98,3.92,167]];
export const Q={
 gost:rect(-16.15,.74,-10.10,7.83),stol:rect(-20.44,.74,-16.32,7.94),vved:[[-22.55,.74],[-20.61,.74],[-20.61,8.04],[-25.25,8.04]],
 per:rect(-15.32,8.61,-11.36,10.91),dev:rect(-15.26,11.09,-11.28,15.54),spal:rect(-18.91,9.96,-15.45,15.57),kab:rect(-21.67,10.09,-19.08,15.61),
 kor:[[-25.34,8.30],[-23.96,8.30],[-23.96,8.65],[-15.52,8.65],[-15.52,9.87],[-25.92,9.87]],
 proh:[[-25.92,9.87],[-24.71,9.87],[-24.71,9.98],[-25.58,12.59],[-26.73,15.18],[-27.89,15.18]],
 van:[[-25.60,12.83],[-21.86,12.74],[-21.86,14.96],[-26.55,14.98]],
 kuh:[[-27.89,15.18],[-21.86,15.18],[-21.86,18.87],[-27.78,17.92],[-28.84,17.60]],
 les:[[-29.45,18.44],[-27.95,18.46],[-21.82,19.52],[-21.82,21.74],[-29.80,20.35],[-29.84,19.91],[-29.50,19.09]],
 lud:[[-23.80,10.13],[-21.86,10.13],[-21.86,12.57],[-24.62,12.62]],
 arka:rect(-6.89,.35,-4.14,16.0)};
const PARTS={kor:[[[-25.34,8.30],[-23.96,8.30],[-23.96,9.87],[-25.92,9.87]],[[-23.96,8.65],[-15.52,8.65],[-15.52,9.87],[-23.96,9.87]]]};
const NM={gost:'Гостиная',stol:'Столовая',vved:'Комната Введенского',per:'Передняя',dev:'Комната девочек',spal:'Спальня',kab:'Кабинет',kor:'Коридор',proh:'Проход',van:'Ванная',kuh:'Кухня',les:'Чёрная лестница',lud:'Людская',arka:'Арка'};
const NOUN={gost:'в гостиной',stol:'в столовой',vved:'в комнате Введенского',per:'в передней',dev:'в комнате девочек',spal:'в спальне',kab:'в кабинете',kor:'в коридоре',proh:'в проходе',van:'в ванной',kuh:'на кухне',les:'на чёрной лестнице',lud:'в людской',arka:'в арке'};
const LN=[['gost','stol'],['stol','vved'],['dev','spal'],['spal','kab'],['per','dev'],['gost','per'],['per','kor'],['spal','kor'],['kab','kor'],['stol','kor'],['vved','kor'],['van','kuh'],['proh','kuh'],['proh','kor'],['kuh','les'],['van','lud']];
const seeOf=id=>{let s=new Set([id]),e=[id];for(let k=0;k<3;k++){const n=[];for(const a of e)for(const[p,q]of LN){const b=p===a?q:q===a?p:null;if(b&&!s.has(b)){s.add(b);n.push(b)}}e=n}return[...s].filter(v=>v!==id)};
// ── проёмы: комнаты, косяк 1 (точка в A, точка в B), косяк 2, верх, низ ──
const GAP=[
 ['gost','stol',[-16.15,1.62],[-16.32,1.62],[-16.15,2.76],[-16.32,2.76],2.67,'anf'],
 ['stol','vved',[-20.44,1.57],[-20.61,1.57],[-20.44,2.83],[-20.61,2.83],2.67,'anf'],
 ['dev','spal',[-15.26,13.63],[-15.45,13.63],[-15.26,14.91],[-15.45,14.91],2.67,'anf'],
 ['spal','kab',[-18.91,13.76],[-19.08,13.76],[-18.91,14.98],[-19.08,14.98],2.67,'anf'],
 ['per','dev',[-14.19,10.91],[-14.19,11.09],[-12.71,10.91],[-12.71,11.09],2.67,'sos'],
 ['gost','per',[-14.30,7.83],[-14.30,8.61],[-13.28,7.83],[-13.28,8.61],2.67,'anf'],
 ['per','kor',[-15.32,8.72],[-15.52,8.72],[-15.32,9.63],[-15.52,9.63],2.96,'sos'],
 ['spal','kor',[-17.80,9.96],[-17.80,9.87],[-16.80,9.96],[-16.80,9.87],2.96,'sos'],
 ['kab','kor',[-20.58,10.09],[-20.58,9.87],[-19.45,10.09],[-19.45,9.87],2.96,'sos'],
 ['stol','kor',[-20.32,7.94],[-20.32,8.65],[-19.49,7.94],[-19.49,8.65],2.96,'sos'],
 ['vved','kor',[-23.25,8.04],[-23.25,8.65],[-22.32,8.04],[-22.32,8.65],2.96,'sos'],
 ['van','kuh',[-23.69,14.97],[-23.69,15.18],[-22.80,14.96],[-22.80,15.18],2.1,'kra'],
 ['proh','kuh',[-27.83,15.18],[-27.83,15.18],[-26.78,15.18],[-26.78,15.18],2.9,'gol'],
 ['kuh','les',[-28.80,17.61],[-28.92,18.45],[-27.90,17.88],[-28.02,18.46],2.1,'kra'],
 // глухие двери: рисуются в неглубокой нише
 ['per',null,[-11.36,8.95],[-11.24,8.95],[-11.36,10.18],[-11.24,10.18],2.9,'sos'],
 ['kor',null,[-23.10,9.87],[-23.10,9.97],[-22.19,9.87],[-22.19,9.97],2.1,'sos'],
 ['kor',null,[-24.56,9.87],[-24.56,9.97],[-24.00,9.87],[-24.00,9.97],2.1,'sos'],
 ['proh',null,[-25.19,11.42],[-25.09,11.45],[-25.42,12.10],[-25.32,12.13],2.1,'sos'],
];
// ── окна квартиры: ось, край, край, наружная грань, внутренняя, комната, краска рамы ──
const WIN=[['A','x',-22.12,-21.04,.16,.74,'vved',0],['B','x',-19.72,-18.73,0,.74,'stol',1],['C','x',-18.08,-17.09,0,.74,'stol',1],['D','x',-15.84,-14.79,.16,.74,'gost',2],['E','x',-13.76,-12.68,.16,.74,'gost',2],['F','x',-11.47,-10.41,.16,.74,'gost',2],
 ['3а','x',-12.43,-11.62,16.33,15.54,'dev',3],['3б','x',-14.56,-13.58,16.33,15.54,'dev',3],['2а','x',-16.65,-15.67,16.33,15.57,'spal',1],['2б','x',-18.73,-17.69,16.33,15.57,'spal',1],['1','x',-20.84,-19.86,16.33,15.61,'kab',4],
 ['к1','z',16.63,17.50,-21.06,-21.86,'kuh',4],['к2','z',17.91,18.72,-21.06,-21.86,'kuh',4]];
const SASH=[0x8d8a80,0xb08a60,0xa6a69c,0x8f938f,0xc9c2b2]; // догадка: рамы кабинета и кухни не видны на снимках

export default function build(K){
 const{M}=K,O=(n,f)=>K.out(n,m=>{m.push().RY(-AL);f(m);m.pop()}),P=(id,f)=>K.in(id,m=>{m.push().RY(-AL);f(m);m.pop()});
 // ── карта вокруг ──
 K.skip('w70');
 for(const[id,fl]of[['w65',1],['w66',1],['w57',5],['r59',5]])K.look(id,{fl});
 K.look('w81',{c:0x8d9176,trim:0xd0d2cf,st:{wall:0x8d9176,base:0x9a8c69,trim:0xd6d6d0,ped:['key','key','frame','none'],belt:[1,2,4],frame:0xdedcd4,rust:0}});
 K.look('w62',{c:0xb28a7c,trim:0xe2d8ca});
 K.look('w60',{c:0xb7a583});
 for(const id of['w69','w82'])K.look(id,{c:0xe2cf9f,trim:0xece4d0});
 for(const w of['w263','w177','w262'])K.street(w,{sf:'asphalt',curb:0});

 // ─── помощники ───
 const TL=0xfff9f0,BLK=0x1b1b1d,TAU=PI*2;
 const A=n=>K.pick(n)?.r??[0,0,.001,.001],AP=n=>{const q=K.pick(n);return q?q.w/q.h:1};
 const ink=(m,md,c=[1,1,1],s=63)=>m.set(M.INK,c,(md*64+s+.5)/255);
 const edge=(q,i)=>{const a=q[i],b=q[(i+1)%q.length],L=hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L];return{a,b,L,u,x:p=>(p[0]-a[0])*u[0]+(p[1]-a[1])*u[1],d:p=>abs((p[0]-a[0])*-u[1]+(p[1]-a[1])*u[0]),w:x=>[a[0]+u[0]*x,a[1]+u[1]*x]}};
 const OPS={},ES={};for(const id in Q){ES[id]=Q[id].map((_,i)=>edge(Q[id],i));OPS[id]=Q[id].map(()=>[])}
 const face=(id,p,q=p)=>{let b=0,bd=1e9;ES[id].forEach((e,i)=>{const x=[e.x(p),e.x(q)],d=e.d(p)+e.d(q)+(min(...x)<-.1||max(...x)>e.L+.1?5:0);if(d<bd){bd=d;b=i}});return b};
 // стоять на грани стены: x вдоль (слева направо изнутри комнаты), y от пола, z в комнату
 const on=(m,id,i,f,y=FL)=>{const e=ES[id][i];m.push().T(e.a[0],y,e.a[1]).RY(atan2(-e.u[1],e.u[0]));f(e.L);m.pop()};
 // то же, но сразу у точки чертежа: ноль под точкой
 const onP=(id,p,f)=>{const i=face(id,p);P(id,m=>on(m,id,i,()=>{m.push().T(ES[id][i].x(p),0,0);f(m);m.pop()}))};
 const on2=(id,i,f)=>P(id,m=>on(m,id,i,L=>f(m,L)));
 // предмет на полу: лицом (+z) в сторону dir чертежа
 const at=(m,X,Z,dir,f,y=FL)=>{m.push().T(X,y,Z).RY(PI-dir*PI/180);f(m);m.pop()};
 // вертикальный лист от точки к точке: лицом направо по ходу; волокна вверх
 const vq=(m,p,q,y0,y1,t=.3)=>m.quad([q[0],y0,q[1]],[0,y1-y0,0],[p[0]-q[0],0,p[1]-q[1]],t);
 // брусок волокнами вдоль длинной стороны
 const brus=(m,x0,y0,x1,y1,z0,z1,f='xXyYZ',t=.6)=>{if(y1-y0>x1-x0){const g={x:'y',X:'Y',y:'X',Y:'x',z:'z',Z:'Z'};m.push().T(x1,y0,0).RZ(PI/2);m.box(0,0,z0,y1-y0,x1-x0,z1,[...f].map(k=>({x:'Y',X:'y',y:'x',Y:'X',z:'z',Z:'Z'})[k]).join(''),t);m.pop()}else m.box(x0,y0,z0,x1,y1,z1,f,t)};
 // коробка с фаской, закрытая со всех сторон: у m.rbox нет нижних фасок и уголков
 const ub=(m,x0,y0,z0,x1,y1,z1,b=.012,t=m.t)=>{m.rbox(x0,y0,z0,x1,y1,z1,b,t);const X=x1-x0,Y=y1-y0,Z=z1-z0,k=min(b,X/2.01,Y/2.01,Z/2.01),a=X-2*k,c=Z-2*k;m.quad([x0+k,y0,z1-k],[a,0,0],[0,k,k],t);m.quad([x1-k,y0,z0+k],[-a,0,0],[0,k,-k],t);m.quad([x1-k,y0,z1-k],[0,0,-c],[k,k,0],t);m.quad([x0+k,y0,z0+k],[0,0,c],[-k,k,0],t);for(const p of[-1,1])for(const q of[-1,1])for(const r of[-1,1]){const u=p>0?x1:x0,v=q>0?y1:y0,w=r>0?z1:z0,s=m.n,g=p*q*r>0;m.v(u,v-q*k,w-r*k,p,q,r,0,0);m.v(u-p*k,v,w-r*k,p,q,r,k,0);m.v(u-p*k,v-q*k,w,p,q,r,0,k);g?m.tri(s,s+1,s+2):m.tri(s,s+2,s+1)}};
 const q4=(m,a,b,c,d,g=0)=>{const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],s=m.n;for(const p of[a,b,c,d])g?m.v(...p,...n,p[1]+p[2]*.3,p[0]+p[2]):m.v(...p,...n,p[0]+p[2],p[1]+p[2]*.3);m.tri(s,s+1,s+2);m.tri(s,s+2,s+3)};
 // стена с проёмами: сетка вершин, у каждой своя краска pt(x,y)
 const skin=(m,x0,x1,y0,y1,ops,st,pt,o={})=>{ops=ops.filter(q=>q.x1>x0&&q.x0<x1&&q.y1>y0&&q.y0<y1);const cut=(a,b,e)=>{const s=[a];for(const v of e.filter(v=>v>a+.004&&v<b-.004).sort((p,r)=>p-r))if(v-s[s.length-1]>.004)s.push(v);s.push(b);const r=[];for(let i=0;i<s.length-1;i++){const n=max(1,ceil((s[i+1]-s[i])/st-.05));for(let k=0;k<n;k++)r.push(s[i]+(s[i+1]-s[i])*k/n)}r.push(b);return r};
  const X=cut(x0,x1,ops.flatMap(q=>[q.x0,q.x1])),Y=cut(y0,y1,ops.flatMap(q=>[q.y0,q.y1])),nx=X.length,ny=Y.length,id=new Int32Array(nx*ny).fill(-1),mat=o.mat??M.PLASTER,al=o.a??1,z=o.z??0,e=o.e??.0015,uv=o.uv??((x,y)=>[(o.uo??0)+x,y]);
  const V=(i,j)=>{const k=j*nx+i;if(id[k]<0){const x=X[i]+(i?i===nx-1?e:0:-e),y=Y[j]+(j?j===ny-1?e:0:-e);m.set(mat,pt(X[i],Y[j]),al);id[k]=m.v(x,y,z,0,0,1,...uv(X[i],Y[j]))}return id[k]};
  for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const cx=(X[i]+X[i+1])/2,cy=(Y[j]+Y[j+1])/2;if(ops.some(q=>cx>q.x0&&cx<q.x1&&cy>q.y0&&cy<q.y1))continue;const a=V(i,j),b=V(i+1,j),c=V(i+1,j+1),d=V(i,j+1);m.tri(a,b,c);m.tri(a,c,d)}};
 // накладка: картинка-маска плиткой tw×th по всей стене, край резкий с любого расстояния
 const over=(m,L,y0,y1,ops,n,tw,th,ox,oy,pt,md,s,z=.004,st=.34)=>{const r=A(n);for(let a=floor(-ox/tw);a*tw+ox<L;a++)for(let b=floor((y0-oy)/th);b*th+oy<y1;b++){const X=a*tw+ox,Y=b*th+oy,x0=max(0,X),x1=min(L,X+tw),p=max(y0,Y),q=min(y1,Y+th);if(x1-x0<.02||q-p<.02)continue;skin(m,x0,x1,p,q,ops,st,pt,{mat:M.INK,a:(md*64+s+.5)/255,z,e:0,uv:(x,y)=>[r[0]+(r[2]-r[0])*(x-X)/tw,r[3]+(r[1]-r[3])*(y-Y)/th]})}};
 // кусок картинки: середина x, низ y; sub — часть листа [x0,y0,x1,y1] в долях
 const nak=(m,n,x,y,w,h,o={})=>{let r=A(n);if(o.sub){const[a,b,c,d]=o.sub,W=r[2]-r[0],H=r[3]-r[1];r=[r[0]+W*a,r[1]+H*b,r[0]+W*c,r[1]+H*d]}if(o.flip)r=[r[2],r[1],r[0],r[3]];ink(m,o.md??3,o.c,o.s);m.push().T(x,y+h/2,o.z??.006);if(o.rot)m.RZ(o.rot);m.pic([-w/2,-h/2,0],[w,0,0],[0,h,0],r,.3);m.pop()};
 // остатки краски: маска, а цвет меняется по точкам; x, y — середина и низ
 const maz=(m,n,x,y,w,h,pt,o={})=>{const r=A(n),[a,b,c,d]=o.sub??[0,0,1,1],U=r[2]-r[0],V=r[3]-r[1];m.push().T(x,y+h/2,o.z??.0066);if(o.rot)m.RZ(o.rot);skin(m,-w/2,w/2,-h/2,h/2,[],.07,typeof pt==='function'?pt:()=>pt,{mat:M.INK,a:((o.s??42)+.5)/255,e:0,uv:(p,q)=>{const e=(p+w/2)/w,f=(q+h/2)/h;return[r[0]+U*lerp(a,c,o.flip?1-e:e),r[1]+V*lerp(d,b,f)]}});m.pop()};
 // тёмная сырость: россыпь мягких пятен в полосе w×h, середина x, низ y
 const pyatna=(m,sd,x,y,w,h,n,c,s=16,r0=.12,r1=.42)=>{for(let i=0;i<n;i++){const r=lerp(r0,r1,Math.pow(h2(i,sd),1.6)),k=.6+.9*h2(i,sd+3),X=x+(h2(i,sd+5)-.5)*max(0,w-r),Y=y+h2(i,sd+9)*max(0,h-r*k);nak(m,'krug',X,Y,r,r*k,{md:0,c,s,rot:(h2(i,sd+7)-.5)*2.4,z:.0044+i*.00004})}};
 // выпуклый контур внутрь на d
 const inset=(q,d)=>{const n=q.length;return q.map((p,i)=>{const e=edge(q,(i-1+n)%n),f=edge(q,i),a=[-e.u[1],e.u[0]],b=[-f.u[1],f.u[0]],k=d/max(.3,1+a[0]*b[0]+a[1]*b[1]);return[p[0]+(a[0]+b[0])*k,p[1]+(a[1]+b[1])*k]})};
 // профиль по периметру: pr — [отступ от стены, высота] снизу вверх
 const girth=(m,q,pr,t=.5,pt,skip=[])=>{const I=pr.map(p=>inset(q,p[0]));for(let k=0;k<pr.length-1;k++){const dy=pr[k+1][1]-pr[k][1],dz=pr[k+1][0]-pr[k][0],l=hypot(dy,dz)||1;for(let i=0;i<q.length;i++){if(skip.includes(i))continue;const j=(i+1)%q.length,A=I[k][i],B=I[k][j],C=I[k+1][j],E=I[k+1][i],e=edge(q,i),N=[-e.u[1]*dy/l,-dz/l,e.u[0]*dy/l],n=max(1,ceil(hypot(B[0]-A[0],B[1]-A[1])/t)),s=m.n;for(let a=0;a<=n;a++){const u=a/n,p=[lerp(A[0],B[0],u),lerp(A[1],B[1],u)],r=[lerp(E[0],C[0],u),lerp(E[1],C[1],u)];if(pt)m.set(m.mat,pt(e.x(p),pr[k][1],i,k));m.v(p[0],pr[k][1],p[1],...N,e.x(p),pr[k][1]);if(pt)m.set(m.mat,pt(e.x(r),pr[k+1][1],i,k+1));m.v(r[0],pr[k+1][1],r[1],...N,e.x(r),pr[k+1][1])}for(let a=0;a<n;a++){const v=s+a*2;m.tri(v,v+2,v+3);m.tri(v,v+3,v+1)}}}};
 const clip=(P0,q)=>{let P=P0;for(let i=0;i<q.length&&P.length;i++){const a=q[i],b=q[(i+1)%q.length],f=p=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]),o=[];for(let k=0;k<P.length;k++){const p=P[k],r=P[(k+1)%P.length],u=f(p),v=f(r);if(u>=0)o.push(p);if(u>=0!==v>=0){const t=u/(u-v);o.push([p[0]+(r[0]-p[0])*t,p[1]+(r[1]-p[1])*t])}}P=o}return P};
 // плоский многоугольник сеткой: up — лицом вверх
 const flat=(m,q,y,up,st,pt,uv=(x,z)=>[x,z])=>{const xs=q.map(p=>p[0]),zs=q.map(p=>p[1]),x0=min(...xs),z0=min(...zs),nx=ceil((max(...xs)-x0)/st),nz=ceil((max(...zs)-z0)/st),V=new Map(),g=p=>{const k=round(p[0]*400)+','+round(p[1]*400);let i=V.get(k);if(i===undefined){if(pt)m.set(m.mat,pt(p[0],p[1]));i=m.v(p[0],y,p[1],0,up?1:-1,0,...uv(p[0],p[1]));V.set(k,i)}return i};for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const c=clip([[x0+i*st,z0+j*st],[x0+(i+1)*st,z0+j*st],[x0+(i+1)*st,z0+(j+1)*st],[x0+i*st,z0+(j+1)*st]],q);if(c.length<3)continue;const I=c.map(g);for(let k=1;k<I.length-1;k++)up?m.tri(I[0],I[k+1],I[k]):m.tri(I[0],I[k],I[k+1])}};
 // паркет «корзинкой» по диагонали: квадраты по пять планок
 const korz=(m,q,y,an,c0,c1,seed,s=.25,n=5)=>{const C=cos(an),S=sin(an),cx=q[0][0],cz=q[0][1],U=q.map(p=>[(p[0]-cx)*C+(p[1]-cz)*S,-(p[0]-cx)*S+(p[1]-cz)*C]),u0=floor(min(...U.map(p=>p[0]))/s),u1=ceil(max(...U.map(p=>p[0]))/s),v0=floor(min(...U.map(p=>p[1]))/s),v1=ceil(max(...U.map(p=>p[1]))/s),W=(u,v)=>[cx+u*C-v*S,cz+u*S+v*C];
  m.set(M.WOOD,0x20150d);flat(m,q,y-.02,1,1.2);
  for(let i=u0;i<u1;i++)for(let j=v0;j<v1;j++){const f=(i+j)&1,kv=h2(i*3+1,j*3+seed),big=fb((i+seed)*.17,j*.17,3);for(let k=0;k<n;k++){const g=0,a=k*s/n,b=(k+1)*s/n,r=f?[[g,a],[s-g,a],[s-g,b],[g,b]]:[[a,g],[b,g],[b,s-g],[a,s-g]],c=clip(r.map(p=>W(i*s+p[0],j*s+p[1])),q);if(c.length<3)continue;const h=h2(i*9+k,j*7+seed);m.set(M.WOOD,sh(mx(c0,c1,min(1,max(0,kv*.46+h*.30+big*.75-.38))),h<.05?-.18:0));const I=c.map(p=>{const X=p[0]-cx,Z=p[1]-cz,u=X*C+Z*S,v=-X*S+Z*C;return m.v(p[0],y,p[1],0,1,0,(f?u:v)+h*7,(f?v:u)+h*5)});for(let e=1;e<I.length-1;e++)m.tri(I[0],I[e+1],I[e])}}};
 // доски вдоль направления an
 const doski=(m,q,y,an,w,c0,c1,seed)=>{const C=cos(an),S=sin(an),cx=q[0][0],cz=q[0][1],U=q.map(p=>[(p[0]-cx)*C+(p[1]-cz)*S,-(p[0]-cx)*S+(p[1]-cz)*C]),v0=floor(min(...U.map(p=>p[1]))/w),v1=ceil(max(...U.map(p=>p[1]))/w),u0=min(...U.map(p=>p[0])),u1=max(...U.map(p=>p[0])),W=(u,v)=>[cx+u*C-v*S,cz+u*S+v*C];m.set(M.WOOD,0x140c07);flat(m,q,y-.02,1,1.2);
  for(let j=v0;j<v1;j++){const h=h2(j,seed),c=mx(c0,c1,h);for(let u=u0;u<u1;u+=.3){const p=clip([W(u,j*w+.0025),W(u+.3005,j*w+.0025),W(u+.3005,(j+1)*w-.0025),W(u,(j+1)*w-.0025)],q);if(p.length<3)continue;const I=p.map(e=>{const X=e[0]-cx,Z=e[1]-cz,k=X*C+Z*S,l=-X*S+Z*C;m.set(M.WOOD,sh(c,-.22*ss(.45,.8,fb(k*.8+j*3.1,l*2+seed,3))));return m.v(e[0],y,e[1],0,1,0,k+h*7,l+h*3)});for(let e=1;e<I.length-1;e++)m.tri(I[0],I[e+1],I[e])}}};
 // тело по кольцам точек (x=cos, z=sin, снизу вверх — лицом наружу)
 const loft=(m,R,k=1)=>{const n=R[0].length,s=m.n,N=R.length;for(let j=0;j<N;j++)for(let i=0;i<=n;i++){const p=R[j][i%n],a=R[j][(i-1+n)%n],b=R[j][(i+1)%n],c=R[max(0,j-1)][i%n],d=R[min(N-1,j+1)][i%n],u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-c[0],d[1]-c[1],d[2]-c[2]];m.v(...p,v[1]*u[2]-v[2]*u[1],v[2]*u[0]-v[0]*u[2],v[0]*u[1]-v[1]*u[0],i/n*k,j*.12)}for(let j=0;j<N-1;j++)for(let i=0;i<n;i++){const a=s+j*(n+1)+i;m.tri(a,a+n+1,a+n+2);m.tri(a,a+n+2,a+1)}};
 const sup=(y,a,b,e=.62,n=28,cx=0,cz=0)=>{const r=[];for(let i=0;i<n;i++){const t=i/n*TAU,c=cos(t),s=sin(t);r.push([cx+Math.sign(c)*Math.pow(abs(c),e)*a,y,cz+Math.sign(s)*Math.pow(abs(s),e)*b])}return r};
 // полоса профиля вдоль ломаной в плане (лицом направо по ходу): pr — [наружу, высота]
 const poyas=(m,path,pr,t=.3)=>{const n=path.length,off=d=>path.map((p,i)=>{const e=i?edge([path[i-1],p],0):null,f=i<n-1?edge([p,path[i+1]],0):null,a=e?[-e.u[1],e.u[0]]:null,b=f?[-f.u[1],f.u[0]]:null;if(!a)return[p[0]+b[0]*d,p[1]+b[1]*d];if(!b)return[p[0]+a[0]*d,p[1]+a[1]*d];const k=d/max(.3,1+a[0]*b[0]+a[1]*b[1]);return[p[0]+(a[0]+b[0])*k,p[1]+(a[1]+b[1])*k]}),I=pr.map(p=>off(p[0]));for(let k=0;k<pr.length-1;k++)for(let i=0;i<n-1;i++){const a=I[k][i],b=I[k][i+1],c=I[k+1][i+1],d=I[k+1][i],y0=pr[k][1],y1=pr[k+1][1];q4(m,[a[0],y0,a[1]],[b[0],y0,b[1]],[c[0],y1,c[1]],[d[0],y1,d[1]])}};
 // старая стена: основа a, пятна b, светлые остатки c, тёмные потёки d; k — доли
 const old=(s,a,b,c,d,k=[.5,.35,.35])=>{a=hx(a);b=hx(b);c=hx(c);d=hx(d);return(x,y)=>{const X=x+s*13.7,Y=y+s*7.3,n1=fb(X*.7,Y*.7,5),n2=fb(X*2.4+5,Y*2.4,4),n3=fb(X*8.3,Y*8.3+9,2),n4=fb(X*1.4+31,Y*1.3+4,5),st=fb(X*1.9,Y*.3+3,3);let r=mx(a,b,ss(.62-k[0]*.3,.62,n1*.65+n2*.35)*.9);r=mx(r,c,ss(.66-k[1]*.24,.70-k[1]*.16,n4*.68+n2*.22+n3*.1)*.8);r=mx(r,d,ss(.64-k[2]*.2,.74,st*.65+n1*.35)*.65);const g=.92+.16*n3;return[r[0]*g,r[1]*g,r[2]*g]}};
 const ROZ=(x,y)=>{const n=fb(x*7+3,y*2.1,3),k=fb(x*11,y*3+8,2);return mx(mx(0xb07482,0xa05468,ss(.35,.65,n)),mx(0xb0705c,0x9a80a0,ss(.45,.55,fb(x*3,y+5,2))),ss(.60,.70,k)*.7)};
 // ─── комнаты: набор знает их границы, стены рисуем сами ───
 for(const id in Q){const L=id==='les',ar=id==='arka';const r=K.room({id,n:NM[id],noun:NOUN[id],q:Q[id].map(p=>T(...p)),y:L?.15:ar?0:FL,h:L?15.5:ar?3.05:HC,wall:null,floor:null,ceil:null,street:id==='lud'?0:1,...(ar?{in:false,out:1}:{}),see:seeOf(id),snd:L||ar?'hall':undefined});if(WIN.some(w=>w[6]===id)||L||ar)r.win=1}
 // проёмы → вырезы в стенах
 const JM=[];for(const[A0,B,p,pb,q,qb,h,k]of GAP){const i=face(A0,p,q),e=ES[A0][i],sw=e.x(p)>e.x(q),L=sw?q:p,Lb=sw?qb:pb,R=sw?p:q,Rb=sw?pb:qb;OPS[A0][i].push({x0:e.x(L),x1:e.x(R),y0:0,y1:h,k});if(B){const j=face(B,Lb,Rb),f=ES[B][j],x=[f.x(Lb),f.x(Rb)],d=B==='les'?FL-.15:0;OPS[B][j].push({x0:min(...x),x1:max(...x),y0:d,y1:d+h,k})}JM.push({A:A0,B,i,L,Lb,R,Rb,h,k})}
 const WI=WIN.map(([n,ax,a,b,out,inn,id,s])=>{const p=ax==='x'?[a,inn]:[inn,a],q=ax==='x'?[b,inn]:[inn,b],i=face(id,p,q),e=ES[id][i],c=(e.x(p)+e.x(q))/2,w=min(1.13,b-a+.05),nw=w/2+.095;OPS[id][i].push({x0:c-nw,x1:c+nw,y0:.74,y1:3.10,win:1});return{n,ax,a,b,out,inn,id,i,c,w,nw,s,th:abs(out-inn)}});
 // окошко из ванной в тёмную людскую
 {const e=ES.van[0],f=ES.lud[2];OPS.van[0].push({x0:e.x([-23.3,12.77]),x1:e.x([-22.75,12.76]),y0:2.2,y1:2.85,k:'okno'});OPS.lud[2].push({x0:f.x([-22.75,12.59]),x1:f.x([-23.3,12.6]),y0:2.2,y1:2.85,k:'okno'})}

 // ─── краска стен по фотографиям: у каждой стены своя ───
 const vecT=(f,y0,y1,c,k)=>(x,y)=>mx(f(x,y),c,ss(y0,y1,y+.35*(fb(x*2.3,y*2.3+40,3)-.5))*k);
 const oh=old(1,0xa29168,0xa58c55,0xcdbe97,0x76684a,[.6,.5,.4]),zl=old(21,0xa6a78e,0x939a80,0xcfc9b0,0x7a765c,[.5,.55,.35]),ser=old(22,0x9b978a,0x888981,0xb6b09f,0x6b675b,[.6,.5,.45]);
 const NOV=3.45;   // где кончается новая штукатурка восточной стены: на открытии музея была в 0,9 м от печи, на записи вечера 28.03.2026 стена серая и слева от витрин
 const nov=(x,y)=>sh(0xe6dfd2,-.05*fb(x*.8,y*.8+3,4)-.03*vn(x*9,y*9));
 const st6e=old(2,0x73603f,0x5c4b33,0x9b8a66,0x43362a,[.6,.35,.5]),st6s=old(31,0x927c59,0x7f6b4d,0xb2a07a,0x5d4c37,[.5,.35,.45]),st6w=old(32,0xa08a69,0x8f7c60,0xc0ad87,0x6c5f4d,[.5,.4,.4]);
 const st7s=old(3,0xaaa598,0x97968e,0xcac5b8,0x716b60,[.6,.6,.35]),st7r=old(33,0x8c7f64,0x6f6750,0xaba083,0x544c3d,[.65,.4,.6]),st7e=old(34,0xaa9d82,0x9d927c,0xc4b898,0x7c6f57,[.5,.45,.4]),st7w=old(35,0x857d6d,0x776f60,0xa39b88,0x5f574a,[.6,.4,.5]);
 const W={
  gost:[(x,y)=>{const g=ss(3.6,.6,x+1.6*(fb(x*1.1,y*1.1+7,3)-.5));return mx(oh(x,y),zl(x+9,y),g*.75)},(x,y)=>x<NOV?nov(x,y):ser(x,y),ser,(x,y)=>mx(zl(x,y),oh(x+4,y),ss(.50,.66,fb(x*.8+3,y*.8,4))*.8)],
  stol:[vecT(old(37,0xb09d79,0x9b8863,0xd2c6a6,0x6c5a42),2.6,3.1,0xd9cfb6,.7),st6e,st6s,st6w],
  vved:[st7e,(x,y)=>mx(st7e(x,y),0x8a8f92,ss(5.5,0,x)*.28),(x,y)=>{const k=ss(2.3,2.7,x+.5*(fb(x*2,y*2,3)-.5));let c=mx(st7r(x,y),st7s(x,y),1-k);if(x<2.45)c=mx(c,0xb9bcb8,ss(1.9,.4,x)*.35);return mx(c,0x84543f,k*ss(.36,.12,y+.3*(fb(x*3,y*3,3)-.5))*.7)},st7w],
  per:Array(4).fill(old(4,0xb0956a,0xa1844f,0xd2bd92,0x76583a,[.55,.5,.4])),
  dev:[old(5,0xc3c0b2,0xafaea2,0xdcd6c6,0x8e8c80,[.6,.6,.35]),old(41,0xcbbf9f,0xb7a57c,0xe0d8c0,0x8c7448),old(42,0xd9d0ba,0xc8bda2,0xe9e2d0,0xa39678),old(43,0xd6cab0,0xc7b896,0xe6ddc8,0xa8977a)],
  spal:[old(44,0xb5ab90,0xa1977e,0xd5ccb0,0x7e725b),old(45,0xa39a88,0x928a7a,0xc4bba6,0x6d6151,[.6,.45,.5]),old(46,0xc2a67c,0xb3925f,0xdac59c,0x8b6f48),old(47,0xc7bc98,0xb6a980,0xdbd2b4,0x94835e)],
  kab:Array(4).fill(old(7,0xcbbda8,0xbca98e,0xe0d6c4,0x94703f,[.45,.5,.35])),
  kor:Array(6).fill(vecT(old(8,0xc3aa86,0xb3956a,0xdccbab,0x8a6a45,[.5,.5,.45]),2.4,3.3,0xe2d6be,.6)),
  proh:Array(6).fill(old(9,0xa98c66,0x977950,0xc4ab82,0x6d5033,[.55,.4,.6])),
  van:Array(4).fill(0).map((_,i)=>{const a=old(10+i,0xd6d1c8,0xc5bfb3,0xe6e2da,0xa39c8e),g=old(50+i,0x8d9a84,0x7b8a76,0xa9b09a,0x6b6a55);return(x,y)=>{const n=fb(x*1.6+i*5,y*1.6,4),l=1.5+.10*(fb(x*2+i,3,3)-.5);return y<l?mx(g(x,y),a(x,y),ss(.52,.62,n)*.85):y<l+.05?0xb08b78:a(x,y)}}),
  kuh:Array(5).fill(old(11,0xdcdad4,0xcdcac2,0xe9e7e1,0xa8a398,[.5,.4,.3])),
  lud:Array(4).fill(old(12,0x6d6458,0x5a5248,0x8a8070,0x3e382f))};
 W.kuh[2]=(x,y)=>{const c=W.kuh[0](x,y);return x>4.75&&x<5.7&&y>.7&&y<1.75?mx(c,0x8fa184,ss(.42,.56,fb(x*3,y*3,3))*.9):c};
 W.stol[3]=((f)=>(x,y)=>mx(f(x,y),0x575248,ss(.63,.70,fb(x*2.7+5,y*2.7,3))*.7))(st6w);
 // накладки: полупрозрачные пятна, светлые чешуйки, выбоины с трещинами
 const OV={gost:[0x6e6a4a,16,0xddd0ac,0x3c3020],stol:[0x4a3d2b,20,0xb9a67c,0x2c2219],vved:[0x6a6456,16,0xc2b99f,0x3f372c],per:[0x7d6038,16,0xdcc89c,0x40301e],dev:[0xa39c86,12,0xece6d8,0x5a4c38],spal:[0x7f745e,16,0xdcd3b8,0x45392b],kab:[0xa48863,14,0xe9e1d2,0x584530],kor:[0x9a7d55,14,0xe3d5b8,0x4e3b26],proh:[0x7a5c3a,18,0xc6b08a,0x3a2918],van:[0xaaa79c,12,0xe9e6df,0x5e584d],kuh:[0xb4b0a6,10,0xefede8,0x5b564c]};
 const NOW=(id,i,x)=>id==='kor'&&i===4&&x>ES.kor[4].x([-24.71,9.87])||id==='proh'&&(i===0||i===1);
 for(const id in W)P(id,m=>{ES[id].forEach((e,i)=>{if(id==='proh'&&i===0)return;const ops=[...OPS[id][i]];if(id==='kor'&&i===4)ops.push({x0:e.x([-24.71,9.87]),x1:e.L+1,y0:-1,y1:9});const f=W[id][i];
  on(m,id,i,L=>{const nw=id==='gost'&&i===1;if(nw)skin(m,0,NOV+.06,0,HC,ops,.18,nov,{mat:M.SMOOTH});skin(m,nw?NOV+.04:0,L,0,HC,ops,id==='gost'||id==='vved'?.11:.14,nw?ser:f,{uo:i*7.3,z:nw?-.0005:0});const q=OV[id];if(!q)return;const gl=id==='vved'&&i%2===1,q1=gl?1:q[1],s=h2(i*7,id.length*31+id.charCodeAt(0)),s2=h2(i*5+2,id.charCodeAt(1));const op=id==='gost'&&i===1?[...ops,{x0:-1,x1:NOV+.2,y0:-1,y1:9}]:ops;
   over(m,L,0,HC,op,'pat',3.1,3.1,-3.1*s,-2.2*s2,(x,y)=>mx(f(x,y),q[0],gl?.30:id==='gost'?.46:.36),0,q1,.003);over(m,L,0,HC,op,'pat',1.15,5.2,-1.15*s2,-4.1*s,(x,y)=>mx(f(x,y),q[0],.32),0,q1,.0032);
   over(m,L,0,HC,op,'pat',4.7,4.1,-4.7*s2,-3.4*s,(x,y)=>mx(f(x,y),q[2],gl?.20:id==='gost'?.34:.26),0,q1,.0036);
   over(m,L,0,HC,op,'chip',2.5,2.5,-2.5*s,-1.9*s2,(x,y)=>mx(f(x,y),q[2],.08+(id==='gost'?.48:.36)*fb(x*1.3,y*1.3+9,3)),1,63,.004);
   over(m,L,0,HC,op,'yamy',2.2,2.2,-2.2*s2,-1.7*s,(x,y)=>mx(f(x,y),q[3],.62),0,34,.005)})});
  m.set(M.SMOOTH);const cp=(x,z)=>mx(mx(0xe9e3d4,0xd8ccb0,ss(.45,.75,fb(x*.8+3,z*.8,5))*.7),0xb9a681,ss(.64,.76,fb(x*2.1+9,z*2.1,4))*.35);for(const q of PARTS[id]??[Q[id]])flat(m,q,FL+HC,0,.22,cp)});
 // рваный край новой белой штукатурки
 on2('gost',1,m=>{const r=A('kray');for(const[y0,y1]of[[0,1.6],[1.6,3.17]])skin(m,NOV-.18,NOV+.58,y0,y1,[],.2,nov,{mat:M.INK,a:(64+63.5)/255,z:.0062,e:0,uv:(x,y)=>[r[0]+(r[2]-r[0])*(x-NOV+.18)/.76,r[3]+(r[1]-r[3])*(y-y0)/(y1-y0)]})});
 // лоскуты, дранка, следы: [комната, точка стены, картинка, низ, ширина, высота, настройки]
 const DR=[[0,0,.41,1],[.41,0,1,.5],[.41,.5,1,1]],OB=[[0,0,.5,1],[.5,0,1,1]],K0=[.0,.0,.0];
 for(const[id,p,n,y,w,h,o]of[
  ['vved',[-20.61,5.85],'dran',.72,.36,.78,{sub:DR[0]}],['vved',[-20.61,7.15],'dran',.14,.62,.42,{sub:DR[2]}],['vved',[-21.45,8.04],'krug',2.3,.5,.3,{md:0,c:0x5c4c38,s:20}],
  ['stol',[-16.32,3.98],'gaz2',1.30,.34,.44,{rot:.05}],['stol',[-16.32,3.62],'oboi',1.02,.30,.38,{sub:[0,.1,.5,.75]}],['stol',[-16.32,4.45],'gaz3',1.72,.42,.24,{}],['stol',[-20.44,3.12],'dran',.30,.34,1.0,{sub:DR[0]}],['stol',[-20.44,4.6],'gaz3',2.35,.5,.28,{}],
  ['spal',[-15.45,12.61],'gaz2',1.18,.34,.46,{}],['spal',[-15.45,13.72],'dran',2.70,.42,.32,{sub:DR[1]}],['spal',[-15.45,14.75],'dran',2.69,.44,.30,{sub:DR[2]}],['spal',[-18.91,15.22],'dran',.35,.26,1.25,{sub:DR[0]}],['spal',[-18.91,13.1],'gaz1',2.42,1.0,.62,{sub:[0,.1,1,.55],c:0xc9a06a}],['spal',[-18.91,12.0],'gaz3',2.5,1.1,.55,{c:0xc9a06a}],['spal',[-18.91,11.2],'oboi',1.55,.34,.48,{sub:OB[1]}],['spal',[-15.45,10.9],'oboi',2.1,.4,.5,{sub:OB[0]}],['spal',[-15.45,15.25],'dran',1.0,.2,.7,{sub:DR[0]}],
  ['kab',[-21.18,10.09],'oboi',1.55,.42,.56,{sub:OB[1]}],['kab',[-19.08,13.45],'dran',.45,.22,1.1,{sub:DR[0]}],['kab',[-19.08,11.2],'gaz3',2.35,.7,.34,{}],['kab',[-21.67,11.3],'krug',1.9,.4,.3,{md:0,c:0x6e4f30,s:22}],
  ['dev',[-14.7,11.09],'krug',1.7,.5,.7,{md:0,c:0x8f9088,s:14}],['dev',[-15.26,15.2],'dran',.3,.2,.9,{sub:DR[0]}],
  ['per',[-15.32,9.85],'gaz3',2.35,.5,.3,{}],['per',[-14.9,8.61],'dran',2.2,.36,.4,{sub:DR[1]}],['per',[-12.6,8.61],'krug',2.0,.5,.6,{md:0,c:0x5e452a,s:18}],
  ['gost',[-10.75,7.83],'gaz3',2.74,.5,.26,{}],['gost',[-15.0,7.83],'krug',2.5,.9,.5,{md:0,c:0x6e6a55,s:14}],['gost',[-16.15,6.2],'gaz2',1.9,.3,.36,{sub:[0,.3,1,1]}],['gost',[-16.15,3.1],'krug',2.0,.3,.7,{md:0,c:0x8a6c3c,s:22}],
  ['kor',[-20.9,8.65],'krug',2.6,1.1,.6,{md:0,c:0x7a5c3a,s:16}],['kor',[-19.0,9.87],'gaz3',2.45,.66,.3,{}],['kor',[-24.65,8.30],'gaz3',2.3,.44,.26,{}],
  
  ['kuh',[-24.6,18.44],'krug',2.6,1.4,.8,{md:0,c:0x9d988c,s:12}]])onP(id,p,m=>nak(m,n,0,y,w,h,o));
 onP('vved',[-22.12,8.04],m=>pyatna(m,3,.05,.2,.34,2.5,13,0x4a4336,14,.10,.34));onP('vved',[-23.42,8.04],m=>{pyatna(m,5,-.02,.2,.36,2.6,16,0x474136,15,.10,.40);pyatna(m,8,.55,.22,.7,.8,12,0x3c382e,14,.08,.28)});onP('vved',[-24.7,8.04],m=>pyatna(m,11,.05,.2,1.0,2.4,18,0x5a5140,6,.08,.34));
 on2('gost',0,m=>{pyatna(m,21,3.60,.75,.12,1.9,11,0x4a4234,22,.05,.13);pyatna(m,22,2.25,.8,.16,1.9,8,0x7a5a3a,10,.07,.2);pyatna(m,23,2.75,.85,.7,2.0,7,0x6e6440,6,.15,.5)});onP('gost',[-10.45,7.0],()=>0);
 onP('proh',[-27.2,13.3],m=>pyatna(m,31,0,.1,1.3,2.9,14,0x6b4d30,10,.2,.8));onP('proh',[-26.2,13.98],m=>pyatna(m,33,0,.1,1.1,2.7,14,0x5b4027,12,.2,.7));onP('kor',[-18.2,8.65],m=>pyatna(m,35,0,.2,1.4,2.6,10,0x86694a,6,.15,.7));
 // трещина наискосок в столовой
 onP('stol',[-17.7,7.94],m=>{m.set(M.SMOOTH,0x3a2e20);let x=.05,y=.42;const g=[[x,y,.004]];for(let i=0;i<14;i++){x+=.085+.03*h2(i,5);y+=.075+.05*h2(i,9);g.push([x,y+.03*(h2(i,3)-.5),.004])}m.tube(g,k=>.006-.004*k,4)});
 // комната 7: розовая краска, ладонь (рыбку с этой стены отпускаем в play.js)
 onP('vved',[-24.53,8.04],m=>maz(m,'roz',0,1.29,.40,.87,ROZ));onP('vved',[-25.1,8.04],m=>maz(m,'roz',0,.95,.26,1.25,ROZ,{flip:1,s:30}));
 const SL=z=>-22.55-.3695*(z-.74);
 onP('vved',[SL(5.3),5.3],m=>{maz(m,'lad',0,1.36,.17,.21,(x,y)=>mx(0xb0707e,0xa05c6c,fb(x*20,y*20,2)),{s:44});maz(m,'roz',.05,1.72,.34,.44,ROZ,{s:18});maz(m,'roz',-.24,.92,.18,.42,ROZ,{s:12,flip:1})});

 // ─── полы, пороги, откосы ───
 for(const[id,s]of[['gost',3],['stol',11],['vved',19],['per',27],['dev',35],['spal',43],['kab',51]])P(id,m=>korz(m,Q[id],FL,PI/4,id==='vved'?0x94806c:0xb99f8a,id==='vved'?0x6a584a:0x826855,s));
 // заплата паркета в комнате 7
 P('vved',m=>korz(m,[[-24.2,6.0],[-23.4,6.8],[-24.2,7.6],[-24.95,6.9]],FL+.004,0,0x9c8e74,0x84775f,77,.4,8));
 P('kor',m=>{for(const q of PARTS.kor)doski(m,q,FL,0,.185,0xb08d74,0x8a6650,5)});P('proh',m=>doski(m,Q.proh,FL,PI/2+.355,.185,0x9a7258,0x734f3a,9));
 P('van',m=>{m.set(M.CONCRETE);flat(m,Q.van,FL,1,.3,(x,z)=>mx(0x7a766b,0x5f5a4e,fb(x*1.3,z*1.3,4)))});P('kuh',m=>doski(m,Q.kuh,FL,0,.2,0x8c7564,0x68564a,13));P('lud',m=>doski(m,Q.lud,FL,0,.2,0x4a3222,0x35241a,17));
 const VC={anf:0xa17b5c,sos:0xbf9a6c,kra:0x8d8574,gol:0xb7a892};
 for(const j of JM)P(j.A,m=>{const c=VC[j.k],h=FL+j.h;m.set(j.k==='gol'?M.PLASTER:M.WOOD,c);if(hypot(j.L[0]-j.Lb[0],j.L[1]-j.Lb[1])>.02){vq(m,j.L,j.Lb,FL,h);vq(m,j.Rb,j.R,FL,h);q4(m,[j.L[0],h,j.L[1]],[j.Lb[0],h,j.Lb[1]],[j.Rb[0],h,j.Rb[1]],[j.R[0],h,j.R[1]]);m.set(M.WOOD,0x8f755c);{const u=[(j.Lb[0]-j.L[0]),(j.Lb[1]-j.L[1])],l=hypot(...u)||1,e=.05/l,A=p=>[p[0]-u[0]*e,FL-.006,p[1]-u[1]*e],B=p=>[p[0]+u[0]*e,FL-.006,p[1]+u[1]*e];q4(m,A(j.R),B(j.Rb),B(j.Lb),A(j.L))}const y=FL+.002;q4(m,[j.R[0],y,j.R[1]],[j.Rb[0],y,j.Rb[1]],[j.Lb[0],y,j.Lb[1]],[j.L[0],y,j.L[1]])}});

 // ─── наличники, фрамуги, двери ───
 const kosyak=(m,x0,x1,h,c,w,t,top=0)=>{m.set(M.WOOD,c);brus(m,x0-w,0,x0,h,0,t);brus(m,x1,0,x1+w,h,0,t);brus(m,x0-w,h,x1+w,h+w,0,t+.004);if(top){m.box(x0-w-.02,h+w,0,x1+w+.02,h+w+.025,t+.025,'xXyYZ',.6)}m.set(M.WOOD,sh(c,-.18));for(const x of[x0-w*.68,x1+w*.58])brus(m,x,0,x+w*.12,h,t,t+.006,'xXZ');m.box(x0,h+w*.55,t+.004,x1,h+w*.68,t+.01,'yYZ',.6)};
 for(const j of JM){for(const[id,a,b]of j.B?[[j.A,j.L,j.R],[j.B,j.Rb,j.Lb]]:[[j.A,j.L,j.R]]){const i=face(id,a,b),e=ES[id][i],x=[e.x(a),e.x(b)];if(id==='les'||j.k==='gol')continue;P(id,m=>on(m,id,i,()=>j.k==='sos'?kosyak(m,min(...x),max(...x),j.h,0xc4a077,.115,.028,j.h>2.5):j.k==='anf'?kosyak(m,min(...x),max(...x),j.h,0xa6805f,.045,.012):kosyak(m,min(...x),max(...x),j.h,0xa89f8d,.10,.022)))}}
 // фрамуга над дверью: w от точки к точке, стёкла в сетке
 const fram=(id,a,b,cols,rows)=>P(id,m=>{const L=hypot(b[0]-a[0],b[1]-a[1]);m.push().T(a[0],FL,a[1]).RY(atan2(-(b[1]-a[1]),b[0]-a[0]));m.set(M.WOOD,0xbf9a6c);m.box(0,2.2,-.05,L,2.29,.05,'yYzZ',.6);for(const[p,q,r,s]of[[0,2.29,.05,2.96],[L-.05,2.29,L,2.96],[0,2.9,L,2.96]])brus(m,p,q,r,s,-.025,.025,'xXyYzZ');for(let i=1;i<cols;i++)brus(m,.05+(L-.1)*i/cols-.012,2.29,.05+(L-.1)*i/cols+.012,2.9,-.02,.02,'xXzZ');for(let i=1;i<rows;i++)m.box(.05,2.29+.61*i/rows-.012,-.02,L-.05,2.29+.61*i/rows+.012,.02,'yYzZ',.6);m.glass=true;m.set(M.GLASS,0xdfe6df,.14);m.quad([.05,2.29,0],[L-.1,0,0],[0,.61,0],9);m.glass=false;m.pop()});
 fram('kor',[-19.49,8.60],[-20.32,8.60],4,2);fram('vved',[-23.25,8.10],[-22.32,8.10],2,1);fram('kor',[-15.58,8.72],[-15.58,9.63],3,1);fram('spal',[-16.80,9.93],[-17.80,9.93],3,1);fram('kab',[-19.45,10.0],[-20.58,10.0],3,1);fram('per',[-11.30,8.95],[-11.30,10.18],2,1);P('per',m=>{m.set(M.PLASTER,0x5d5444);vq(m,[-11.236,8.95],[-11.236,10.18],FL+2.15,FL+2.98)});
 // полотно двери: x от петли, y от пола, лицо с двух сторон; pn — филёнки
 const PN={anf:w=>[[.09,.16,w-.09,.74],[.09,.98,w-.09,2.04],[.09,2.18,w-.09,2.52]],sos:w=>[[.12,1.24,w/2-.045,2.07],[w/2+.045,1.24,w-.12,2.07],[.12,.86,w-.12,1.10],[.12,.2,w-.12,.72]]};
 const DC={krem:[0xd3ccb6,0xbdb398,0xa58a66,M.SMOOTH],zel:[0x9b9f88,0x838973,0xa88760,M.SMOOTH],sos:[0xc6a274,0x9f7b52,0xdcc49a,M.WOOD],van:[0xb0977a,0x92785c,0xcfc6b2,M.WOOD],kra:[0xa4503c,0x8a3f30,0xd2b79a,M.SMOOTH]};
 const list=(m,w,h,kind,kind2=kind,kn=1)=>{for(const s of[0,1]){const[c,c2,ch,mt]=DC[s?kind2:kind],sd=(w*97+h*31+s*7)|0,pt=(x,y)=>mx(c,c2,ss(.4,.72,fb(x*2.2+sd,y*1.6,4))),g=PN[h>2.4?'anf':'sos'](w);m.push();if(s)m.T(w,0,0).RY(PI);m.T(0,0,.02);const uv=(x,y)=>[y+sd,x];skin(m,0,w,.01,h,g.map(p=>({x0:p[0],y0:p[1],x1:p[2],y1:p[3]})),.25,pt,{mat:mt,uv,e:0});
   for(const[a,b,x,y]of g){const d=.022,i=min(.03,(x-a)/2-d-.026),z=-.012;m.set(mt,sh(pt(a,b),-.10));q4(m,[a,b,0],[x,b,0],[x-d,b+d,z],[a+d,b+d,z]);q4(m,[x,b,0],[x,y,0],[x-d,y-d,z],[x-d,b+d,z],1);q4(m,[x,y,0],[a,y,0],[a+d,y-d,z],[x-d,y-d,z]);q4(m,[a,y,0],[a,b,0],[a+d,b+d,z],[a+d,y-d,z],1);skin(m,a+d,x-d,b+d,y-d,[],.3,pt,{mat:mt,uv,z,e:0});const e=d+i;m.set(mt,sh(pt(a,y),.05));for(const[p,q,r,t]of[[[a+e,b+e],[x-e,b+e],[x-e-.02,b+e+.02],[a+e+.02,b+e+.02]],[[x-e,b+e],[x-e,y-e],[x-e-.02,y-e-.02],[x-e-.02,b+e+.02]],[[x-e,y-e],[a+e,y-e],[a+e+.02,y-e-.02],[x-e-.02,y-e-.02]],[[a+e,y-e],[a+e,b+e],[a+e+.02,b+e+.02],[a+e+.02,y-e-.02]]])q4(m,[...p,z],[...q,z],[...r,z+.008],[...t,z+.008]);skin(m,a+e+.02,x-e-.02,b+e+.02,y-e-.02,[],.4,pt,{mat:mt,uv,z:z+.008,e:0})}
   if(kind!=='sos'||s)over(m,w,.02,h-.01,g.map(p=>({x0:p[0],y0:p[1],x1:p[2],y1:p[3]})),'chip',1.0,1.5,-.37*sd%1.0,-.7,()=>ch,1,63,.0015,.5),over(m,w,.02,h-.01,[],'yamy',1.1,1.1,-.3*sd%1.1,-.4,()=>sh(ch,-.3),0,40,.002,.5);
   if(kn){m.set(M.COPPER,0xb39248);m.push().T(w-.055,1.02,0);m.box(-.018,-.09,0,.018,.09,.005,'xXyYZ',1);m.tube([[0,.02,0],[0,.02,.045],[-.09,.018,.05]],.008,6);m.pop()}m.pop()}
  m.set(DC[kind][3],DC[kind][1]);m.quad([w,0,.02],[0,0,-.04],[0,h,0],.6);m.quad([0,0,-.02],[0,0,.04],[0,h,0],.6);m.quad([0,h,.02],[w,0,0],[0,0,-.04],.6)};
 const dver=(id,H,E,w,h,k,k2)=>P(id,m=>{m.push().T(H[0],FL+.008,H[1]).RY(atan2(-(E[1]-H[1]),E[0]-H[0]));list(m,w,h,k,k2);m.pop()});
 for(const d of[['stol',[-16.36,1.63],[-16.90,1.53],.56,2.62,'krem'],['stol',[-16.36,2.75],[-16.90,2.85],.56,2.62,'krem'],['vved',[-20.65,1.58],[-21.25,1.47],.62,2.62,'krem'],['vved',[-20.65,2.82],[-21.25,2.93],.62,2.62,'krem'],
  ['spal',[-15.49,13.64],[-16.10,13.50],.63,2.62,'krem','zel'],['spal',[-15.49,14.90],[-16.10,15.04],.63,2.62,'zel','krem'],['spal',[-18.87,13.77],[-18.30,13.64],.60,2.62,'krem'],['spal',[-18.87,14.97],[-18.30,15.10],.60,2.62,'zel'],
  ['per',[-14.18,10.87],[-14.28,10.18],.73,2.62,'sos'],['per',[-12.72,10.87],[-12.62,10.18],.73,2.62,'sos'],['gost',[-14.29,7.79],[-14.36,7.30],.50,2.62,'krem'],['gost',[-13.29,7.79],[-13.22,7.30],.50,2.62,'krem'],
  ['kor',[-15.56,8.74],[-16.45,8.80],.90,2.19,'sos'],['spal',[-16.81,10.0],[-16.75,10.96],.99,2.19,'sos'],['kor',[-19.47,8.70],[-18.66,8.77],.82,2.19,'sos'],['kab',[-20.57,10.13],[-20.65,11.2],1.10,2.19,'sos'],
  ['van',[-23.68,14.93],[-23.76,14.06],.87,2.08,'van'],['les',[-28.92,18.49],[-29.02,19.3],.86,2.08,'kra']])dver(...d);
 P('spal',m=>{m.push().T(-18.87,FL+.008,14.97).RY(atan2(-(15.10-14.97),-18.30+18.87));m.T(.60,0,0).RY(PI).T(0,0,.0205);m.set(M.SMOOTH,0x2f2c28);for(let i=0;i<13;i++){const y=.78+i*.066+.02*h2(i,4),w=.03+.03*h2(i,6);m.quad([.012+.02*h2(i,8),y,0],[w,.003*(h2(i,2)-.5),0],[0,.0035,0],1);m.quad([.02+w,y+.004,0],[.018,.002,0],[0,.003,0],1);m.quad([.02+w,y-.004,0],[.012,-.002,0],[0,.003,0],1)}m.pop()});
 // закрытые двери: парадная, людская, два туалета
 dver('per',[-11.30,8.95],[-11.30,10.18],1.23,2.19,'sos');dver('kor',[-22.19,9.93],[-23.10,9.93],.91,2.09,'sos');dver('kor',[-24.00,9.93],[-24.56,9.93],.56,2.09,'sos');dver('proh',[-25.38,12.11],[-25.15,11.44],.70,2.09,'sos');

 // ─── плинтус, карниз, лепнина ───
 for(const id of['gost','stol','vved','per','dev','spal','kab'])P(id,m=>ES[id].forEach((e,i)=>on(m,id,i,L=>{let S=id==='vved'?i===2?[[0,1.6]]:[]:[[0,L]];for(const o of OPS[id][i])if(o.y0<.05)S=S.flatMap(([p,q])=>o.x1<=p||o.x0>=q?[[p,q]]:[[p,o.x0-.12],[o.x1+.12,q]].filter(([a,b])=>b-a>.04));m.set(M.SMOOTH,0x1a1b1d);for(const[p,q]of S){m.box(p,0,0,q,.19,.018,'xXYZ',.45);if(q-p>1.4){m.push().T(p+(q-p)*.7,.11,.018);m.set(M.SMOOTH,0x0e0e0f);m.box(-.04,-.04,0,.04,.04,.008,'xXyYZ',1);m.pop();m.set(M.SMOOTH,0x1a1b1d)}}})));
 const KZ=[[0,3.135],[.02,3.14],[.034,3.152],[.046,3.165],[.046,3.186],[.018,3.196],[.022,3.25],[.045,3.33],[.09,3.41],[.155,3.47],[.24,3.515],[.33,3.54],[.43,3.549]],kc=(x,y,i,k)=>mx(k<6?0xded2b4:0xe8e2d2,0xb9a581,ss(.42,.78,fb(x*1.1+i*5,y*3+k*.7,4))*.7);
 for(const id of['gost','stol','vved','per','dev','spal','kab'])P(id,m=>{m.push().T(0,FL,0);m.set(M.SMOOTH);girth(m,Q[id],id==='gost'||id==='vved'||id==='stol'?KZ:KZ.filter((_,k)=>k%2===0||k===5),.42,kc);m.pop()});
 // белёные валики на потолке
 const lep=(m,p,r=.018,cl=true,c=0xefe9db)=>{if(cl&&r>.013){const a=inset(p,-r*1.9),b=inset(p,r*1.9),n=p.length,s=m.n;m.set(M.SMOOTH,0xb3a586);for(let i=0;i<n;i++){m.v(a[i][0],FL+HC-.0012,a[i][1],0,-1,0,a[i][0],a[i][1]);m.v(b[i][0],FL+HC-.0012,b[i][1],0,-1,0,b[i][0],b[i][1])}for(let i=0;i<n;i++){const j=(i+1)%n,u=s+i*2,v=s+j*2,w=(p[j][0]-p[i][0])*(b[i][1]-a[i][1])-(p[j][1]-p[i][1])*(b[i][0]-a[i][0])>0;w?(m.tri(u,v,v+1),m.tri(u,v+1,u+1)):(m.tri(u,v+1,v),m.tri(u,u+1,v+1))}}m.set(M.SMOOTH,c);m.tube(p.map(([x,z])=>[x,FL+HC-.001,z]),r,6,cl)},ell=(x,z,a,b,g,n=28)=>[...Array(n)].map((_,i)=>{const t=i/n*TAU,c=cos(g),s=sin(g),u=cos(t)*a,v=sin(t)*b;return[x+u*c-v*s,z+u*s+v*c]});
 const dens=(p,t=.3)=>p.flatMap((a,i)=>{const b=p[(i+1)%p.length],n=max(1,round(hypot(b[0]-a[0],b[1]-a[1])/t));return[...Array(n)].map((_,k)=>[lerp(a[0],b[0],k/n),lerp(a[1],b[1],k/n)])});
 const vog=(x0,z0,x1,z1,d,n=6)=>{const r=[];for(let i=0;i<=n;i++){const t=i/n;r.push([x1-sin(t*PI)*d,lerp(z0,z1,t)])}for(let i=0;i<=n;i++){const t=i/n;r.push([x0+sin(t*PI)*d,lerp(z1,z0,t)])}return r};
 P('gost',m=>{for(const d of[.47,.53])lep(m,dens(inset(Q.gost,d),.5),d<.5?.02:.011);
  for(const[x,z,a,b,g]of[[-14.65,2.25,.645,.40,45],[-11.57,2.25,.645,.40,-45],[-11.57,6.33,.645,.40,45],[-14.65,6.33,.645,.40,-45]])for(const[k,r]of[[1,.024],[.90,.012],[.80,.016]])lep(m,ell(x,z,a*k,b*k,g*PI/180),r);
  for(const z of[1.73,6.11])for(const[k,r]of[[0,.02],[.055,.012]])lep(m,dens(vog(-14.3+k,z+k,-11.95-k,z+.73-k,.22),.4),r);
  for(const[k,r]of[[0,.024],[.07,.012],[.12,.014]])lep(m,dens(inset([[-13.85,2.93],[-12.47,2.93],[-11.80,3.52],[-11.80,5.06],[-12.47,5.65],[-13.85,5.65],[-14.52,5.06],[-14.52,3.52]],k)),r);
  for(const s of[0,1]){const x=s?-10.98:-15.32,u=s?-1:1;for(const[k,r]of[[0,.018],[.05,.011]])lep(m,dens([[x+u*k,3.0+k],[x+u*(.36-k),3.0+k],[x+u*(.40-k),3.42],[x+u*(.40-k),5.16],[x+u*(.36-k),5.58-k],[x+u*k,5.58-k]].slice(0,6)),r)}
  // золотая звезда на овале, датчик
  m.set(M.GOLD,0xd8b45a);m.push().T(-11.57,FL+HC-.004,2.25).RX(PI/2);const g=[];for(let k=0;k<10;k++){const a=k/10*TAU,r=k%2?.028:.07;g.push([cos(a)*r,sin(a)*r])}m.fan([[0,0],...g,g[0]],.002);m.pop();m.set(M.SMOOTH,0x141416);m.cyl(-13.17,FL+HC-.05,2.63,.05,.05,14)});
 P('vved',m=>{for(const[d,r]of[[.55,.024],[.61,.012],[.70,.014]])lep(m,dens(inset(Q.vved,d),.5),r);m.push().T(-22.2,FL+HC,4.4);m.set(M.PLASTER,0xe6dfcf);for(const[r,h]of[[.46,.012],[.30,.02],[.14,.035]])m.lathe([[r*.2,-h],[r*.8,-h],[r,-h*.4],[r,0]],22);for(let k=0;k<12;k++){m.push().RY(k/12*TAU).T(0,-.012,.36);m.S(1,.25,1.9);m.sphere(0,0,0,.045,8);m.pop()}m.set(M.SMOOTH,0x2a2623);m.tube([[0,0,0],[0,-.42,0]],.004,4);m.set(M.COPPER,0x8c7038);m.cyl(0,-.49,0,.018,.07,8);m.set(M.EMIT,0xffe2b4,.9);m.sphere(0,-.545,0,.034,10,.046);m.pop()});
 P('stol',m=>{for(const[d,r]of[[.55,.022],[.61,.012],[.95,.014]])lep(m,dens(inset(Q.stol,d),.5),r);for(const[k,r]of[[1,.024],[.9,.012],[.78,.016]])lep(m,ell(-18.38,4.34,.62*k,.95*k,0,32),r)});

 // ─── окна изнутри: ниша, две рамы, форточка ───
 const okno=(m,w)=>{const c=w.c,n=w.nw,h=w.w/2,y0=.74,y1=3.02,col=SASH[w.s],wd=w.s===1,mt=wd?M.WOOD:M.SMOOTH,bar=(x0,a,x1,b,z,d=.045)=>brus(m,x0,a,x1,b,z-d,z,'xXyYzZ',.9);
  m.set(M.PLASTER,0xddd5bf);const z1=-.2;m.quad([c-n,y0,0],[0,0,z1],[0,3.10-y0,0],.25);m.quad([c+n,y0,z1],[0,0,-z1],[0,3.10-y0,0],.25);m.quad([c-n,3.10,0],[0,0,z1],[2*n,0,0],.25);
  // узкий валик вокруг ниши
  m.set(wd?M.WOOD:M.PLASTER,wd?0x9a6434:0xe2dac6);for(const[p,q,r,s]of[[c-n-.03,y0,c-n,3.13],[c+n,y0,c+n+.03,3.13],[c-n-.03,3.10,c+n+.03,3.135]])brus(m,p,q,r,s,0,.016);
  m.set(mt,col);for(const[z,k]of[[-.2,1],[-.4,0]]){const X0=c-n,X1=c+n;m.set(mt,wd?sh(col,.12):mx(col,0xe4dcc6,.6));bar(X0,y0,c-h+.06,3.10,z,.05);bar(c+h-.06,y0,X1,3.10,z,.05);m.set(mt,col);bar(c-h+.06,y1-.06,c+h-.06,3.10,z,.05);bar(c-h+.06,y0,c+h-.06,y0+.05,z,.05);m.set(mt,sh(col,.06));for(const[a,b]of[[y0+.05,1.905],[1.955,2.27],[2.33,y1-.06]]){bar(c-h+.06,a,c-h+.105,b,z-.008);bar(c+h-.105,a,c+h-.06,b,z-.008);bar(c-h+.105,a,c+h-.105,a+.04,z-.008);bar(c-h+.105,b-.035,c+h-.105,b,z-.008)}m.set(mt,col);bar(c-h+.06,2.27,c+h-.06,2.33,z-.004);bar(c-h+.06,1.905,c+h-.06,1.955,z-.004);const f=(h-.06)*.38;for(const s of[-1,1])bar(c+s*f-.028,1.955,c+s*f+.028,2.27,z)}
  for(const s of[-1,1]){const x=c+s*(h-.05);s<0?m.quad([x,y0,-.25],[0,0,-.15],[0,y1-y0,0],.6):m.quad([x,y0,-.4],[0,0,.15],[0,y1-y0,0],.6)}m.quad([c-h,y0+.05,-.25],[2*h,0,0],[0,0,-.15],.6);m.quad([c-h,y1-.05,-.25],[0,0,-.15],[2*h,0,0],.6);
  m.set(wd?M.WOOD:M.SMOOTH,w.s===0?0xe8e4da:wd?0x9a6a3c:0xc9c5b8);ub(m,c-n-.07,y0-.045,-.2,c+n+.07,y0,.075,.012,.4);
  // шпингалет слева, петли
  m.set(M.METAL,0x17181a);m.tube([[c-h+.085,.84,-.19],[c-h+.085,2.95,-.19]],.007,5);for(const y of[1.45,2.12,2.5])m.box(c-h+.065,y-.03,-.2,c-h+.105,y+.03,-.18,'xXyYZ',1);m.tube([[c-h+.085,1.45,-.185],[c-h+.085,1.42,-.13],[c-h+.03,1.40,-.12]],.007,5);
  m.glass=true;m.set(M.GLASS,0xdfe9ea,.10);for(const z of[-.222,-.422])m.quad([c-h+.05,y0+.05,z],[2*h-.1,0,0],[0,y1-y0-.1,0],9);m.glass=false};
 for(const w of WI)P(w.id,m=>on(m,w.id,w.i,()=>okno(m,w)));
 // ─── общие вещи ───
 const mbox=(m,mt,c,...b)=>{m.set(mt,c);m.box(...b)};
 // чугунная батарея: n секций от x вдоль стены
 const bat=(m,x,n,c=0x25211e)=>{m.set(M.SMOOTH,c);for(let i=0;i<n;i++){const X=x+i*.1;ub(m,X+.004,.09,.055,X+.096,.65,.185,.034,1)}m.tube([[x-.04,.13,.12],[x+n*.1+.04,.13,.12]],.022,6);m.tube([[x-.04,.61,.12],[x+n*.1+.04,.61,.12]],.022,6);for(const X of[x-.04,x+n*.1+.04])for(const y of[.13,.61])m.sphere(X,y,.12,.027,8);for(const k of[.6,n-.6])m.box(x+k*.1-.02,0,.09,x+k*.1+.02,.1,.15,'xXzZ',1)};
 const truba=(m,p,r=.017,c=0x1e1c1a)=>{m.set(M.METAL,c);m.tube(p,r,6)};
 for(const w of WI){if(w.id==='kuh')continue;const e=ES[w.id][w.i];P(w.id,m=>on(m,w.id,w.i,L=>{const n=w.n==='F'?10:w.n==='3а'||w.n==='2а'||w.n==='1'||w.n==='A'?11:12,x=min(L-n*.1-.08,max(.12,w.c-n*.05));bat(m,x,n)}))}
 // стояки и трубы вдоль окон
 on2('gost',0,(m,L)=>{truba(m,[[.08,0,.11],[.08,3.42,.11]],.02);truba(m,[[5.85,0,.11],[5.85,2.62,.11],[5.78,2.8,.13],[5.72,3.35,.13],[5.72,3.45,.11]],.02);truba(m,[[.08,.69,.10],[1.9,.69,.10],[1.95,.61,.10],[4.6,.61,.10]],.014);truba(m,[[.08,.10,.10],[5.85,.10,.10]],.014,0x6b5240);for(const y of[.5,1.7,2.9])for(const x of[.08,5.85])mbox(m,M.METAL,0x1e1c1a,x-.03,y,.0,x+.03,y+.02,.13,'xXyYZ',1)});
 on2('stol',0,(m,L)=>{truba(m,[[1.93,0,.1],[1.93,3.42,.1]],.021);truba(m,[[1.93,.61,.1],[.5,.61,.1]],.014);truba(m,[[1.93,.13,.1],[3.6,.13,.1]],.014);m.push().T(1.72,2.86,0);nak(m,'veer',0,-.08,.16,.16);m.pop()});
 on2('spal',2,(m,L)=>{truba(m,[[1.62,0,.1],[1.62,3.42,.1]],.021);truba(m,[[1.62,.61,.1],[3.0,.61,.1]],.014);truba(m,[[1.62,.13,.1],[.4,.13,.1]],.014)});
 on2('vved',1,(m,L)=>{for(const x of[.10,.24])truba(m,[[x,0,.06],[x,3.42,.06]],.021)});
 on2('dev',2,(m,L)=>{truba(m,[[.07,0,.1],[.07,3.42,.1]],.02);truba(m,[[.07,.61,.1],[1.0,.61,.1]],.014)});
 on2('per',1,(m,L)=>{truba(m,[[2.16,0,.05],[2.16,3.42,.05]],.018)});
 // наружная проводка и круглые выключатели
 const vykl=(m,x,y)=>{m.set(M.SMOOTH,0x141416);m.push().T(x,y,0).RX(PI/2);m.lathe([[0,.03],[.02,.03],[.034,.022],[.038,0]].reverse(),14);m.pop();truba(m,[[x,y+.03,.006],[x,3.1,.006]],.004,0x141416)};
 for(const[id,p,y]of[['gost',[-16.15,3.05],1.5],['stol',[-16.9,7.94],1.5],['vved',[-22.12,8.04],1.45],['per',[-15.32,9.76],1.5],['dev',[-14.42,11.09],1.45],['spal',[-16.6,9.96],1.45],['kab',[-19.2,10.09],1.45],['kor',[-21.9,8.65],1.5],['proh',[-26.35,10.9],1.5]])onP(id,p,m=>vykl(m,0,y));
 // напольный спот: стойка, белый отражатель в угол потолка
 const stoj=(id,X,Z,tx,tz,i,o={})=>P(id,m=>{const d=hypot(tx,tz)||1,ux=tx/d,uz=tz/d;m.push().T(X,FL,Z);m.set(M.METAL,0x161618);m.box(-.225,0,-.225,.225,.014,.225,'xXYzZ',1);m.cyl(0,.014,0,.019,2.36,8,.019,false);m.set(M.SMOOTH,0x1a1a1c);ub(m,-.05,2.30,-.05,.05,2.42,.05,.01,1);m.push().T(0,2.44,0).RY(atan2(ux,uz)).RX(.55);ub(m,-.07,-.05,-.06,.07,.05,.06,.012,1);m.set(M.SMOOTH,0xddd9ce);m.lathe([[.03,.05],[.05,.055],[.098,.15],[.094,.152],[.04,.075],[0,.07]],16);m.set(M.EMIT,0xfff1da,.95);m.sphere(0,.088,0,.03,8);m.pop();m.light(ux*.12,2.68,uz*.12,TL,i,o.r??.07);m.pop()});
 // спот на прищепке под карнизом
 const prish=(id,p,y,i,o={})=>onP(id,p,m=>{m.set(M.SMOOTH,0x161618);m.box(-.03,y-.04,0,.03,y+.04,.05,'xXyYZ',1);m.push().T(0,y+.02,.11).RX(-.5+(o.dn?1.9:0));m.cyl(0,-.06,0,.036,.13,12,.042);m.set(M.EMIT,0xfff1da,.95);m.sphere(0,.075,0,.026,8,.012);m.pop();m.light(0,y+(o.dn?-.16:.16),o.dn?.26:.16,TL,i,.05)});
 // витрина первой выставки: чёрный щит с окошком и лампой-дугой
 const duga=(m,x,y,z,k=1)=>{m.set(M.COPPER,0x4a3524);m.tube([[x,y,z],[x,y+.17,z-.01],[x,y+.27,z+.05],[x,y+.29,z+.12*k],[x,y+.24,z+.19*k],[x,y+.17,z+.21*k]],.0075,6);m.cyl(x,y+.07,z+.21*k,.030,.11,12,.027);m.set(M.EMIT,0xffdca8,.95);m.push().T(x,y+.069,z+.21*k).RX(PI);m.lathe([[0,.001],[.024,.001]].reverse(),10);m.pop()};
 const vitB=(m,n,w,h,o={})=>{const c=o.c??BLK;m.set(M.SMOOTH,c);m.box(-.25,0,0,.25,1.34,.15,'xXYZ',.45);m.box(-.25,1.875,0,.25,2.0,.15,'xXyYZ',.45);for(const s of[-1,1])m.box(s<0?-.25:.2275,1.34,0,s<0?-.2275:.25,1.875,.15,'xXZ',.45);m.set(M.SMOOTH,o.back??0x26231f);m.quad([-.2275,1.34,.05],[.455,0,0],[0,.535,0],.3);m.set(M.SMOOTH,c);m.quad([-.2275,1.34,.05],[0,0,.1].map(v=>v),[0,.535,0],.6);if(n){m.set(M.ATLAS,[1,1,1]);m.push().T(o.dx??0,1.61+(o.dy??0),.062);if(o.rot)m.RZ(o.rot);m.pic([-w/2,-h/2,0],[w,0,0],[0,h,0],A(n),.3);m.set(M.SMOOTH,0xb79c74);m.box(-w/2,-h/2,-.012,w/2,h/2,-.001,'xXyY',1);m.pop()}m.glass=true;m.set(M.GLASS,0xe6ecec,.07);m.quad([-.2275,1.34,.147],[.455,0,0],[0,.535,0],9);m.glass=false;duga(m,0,2.0,.05);m.light(0,2.03,.30,0xffd9a2,o.i??.9,.03);m.set(M.ATLAS,[1,1,1]);m.pic([.29,1.22,.004],[.10,0,0],[0,.062,0],A('etik'),1)};
 const vitr=(id,p,n,w,h,o)=>onP(id,p,m=>vitB(m,n,w,h,o));
 // рама с картинкой
 const rama=(id,p,n,y,w,h,o={})=>onP(id,p,m=>{const b=o.b??.028,c=o.c??0x141312,W=w/2+b,H=h/2+b;m.push().T(0,y,0);if(o.rot)m.RZ(o.rot);m.set(o.m??M.SMOOTH,c);m.box(-W,-H,0,-w/2,H,.028,'xXyYZ',1);m.box(w/2,-H,0,W,H,.028,'xXyYZ',1);m.box(-w/2,-H,0,w/2,-h/2,.028,'yYZ',1);m.box(-w/2,h/2,0,w/2,H,.028,'yYZ',1);const p=o.pas??0;if(p){m.set(M.SMOOTH,o.pc??0xc6b69b);m.quad([-w/2,-h/2,.011],[w,0,0],[0,h,0],1)}m.set(M.ATLAS,[1,1,1]);m.pic([-w/2+p,-h/2+p,.013],[w-2*p,0,0],[0,h-2*p,0],A(n),.4);m.glass=true;m.set(M.GLASS,0xe9efef,.05);m.quad([-w/2,-h/2,.02],[w,0,0],[0,h,0],9);m.glass=false;m.pop();if(o.et){m.set(M.ATLAS,o.et===2?[.2,.2,.2]:[1,1,1]);m.pic([-W-.02-(o.ex??0),y-H-.12,.004],[.11,0,0],[0,.07,0],A('etik'),1)}});
 // стул с реечной спинкой
 const stul=(m,c=0x4a1c12,o={})=>{m.set(M.WOOD,c);ub(m,-.20,.43,-.19,.20,.465,.21,.012,1);for(const s of[-1,1]){brus(m,s*.18-.018,0,s*.18+.018,.44,.155,.19,'xXzZ');m.push().T(s*.18,0,-.17).RX(-.0);brus(m,-.018,0,.018,.46,-.018,.018,'xXzZ');m.push().T(0,.46,0).RX(-.13);brus(m,-.017,0,.017,.46,-.017,.017,'xXYzZ');m.pop();m.pop();m.box(s*.18-.011,.2,-.16,s*.18+.011,.225,.16,'xXyY',1)}m.box(-.17,.38,.160,.17,.425,.18,'yzZ',1);m.push().T(0,.46,-.17).RX(-.13);ub(m,-.185,.37,-.014,.185,.46,.014,.008,1);m.box(-.17,.10,-.010,.17,.135,.010,'yYzZ',1);for(let i=0;i<4;i++)brus(m,-.115+i*.07,.13,-.095+i*.07,.38,-.006,.006,'xXzZ');m.pop()};
 // стеклянный лист под этикеткой, знак комнаты
 const znak=(id,X,Z,dir,n)=>P(id,m=>at(m,X,Z,dir,()=>{m.push().RX(-.075);m.set(M.SMOOTH,0x16140f);ub(m,-.25,0,-.05,.25,2.0,0,.004,.5);ink(m,1,[.93,.92,.88]);m.pic([.03,1.74,.004],[.13,0,0],[0,.1625,0],A(n),1);m.pop()}));

 // ─── гостиная ───
 stoj('gost',-15.92,1.02,-1,-1,4.2);stoj('gost',-10.28,1.02,1,-1,7.5);
 // рояль: клавиши на северо-запад, хвост на юго-восток
 const RO=[[.728,0],[.735,.9],[.733,1.33],[.70,1.47],[.629,1.548],[.50,1.602],[.355,1.622],[.20,1.612],[.053,1.565],[-.03,1.47],[-.093,1.355],[-.20,1.205],[-.35,1.07],[-.543,.955],[-.66,.89],[-.718,.81],[-.728,.70],[-.728,0]];
 P('gost',m=>at(m,-11.705,1.94,144.8,()=>{const G=[RO[0],RO[1]];for(let i=1;i<RO.length-2;i++){const p=RO[i-1],q=RO[i],r=RO[i+1],s=RO[min(RO.length-1,i+2)],n=max(2,round(hypot(r[0]-q[0],r[1]-q[1])/.045));for(let k=1;k<=n;k++){const t=k/n,f=e=>.5*(2*q[e]+(r[e]-p[e])*t+(2*p[e]-5*q[e]+4*r[e]-s[e])*t*t+(3*q[e]-p[e]-3*r[e]+s[e])*t*t*t);G.push([f(0),f(1)])}}G.push(RO[RO.length-1]);
  const Cw=0x1a100d,ring=(y,k)=>RO.map(([x,z])=>[x*k,y,.8+(z-.8)*k]).reverse(),kr=(y0,y1,k0,k1)=>{const a=ring(y0,k0),b=ring(y1,k1),n=a.length;for(let i=0;i<n-1;i++)q4(m,a[i],a[i+1],b[i+1],b[i])};
  const cap=(y,k,z0,up,c,mt=M.GLOSS)=>{m.set(mt,c);const p=G.map(([x,z])=>[x*k,.8+(z-.8)*k]).filter(q=>q[1]>=z0-.001);const q=[[.728*k,z0],...p.filter(e=>e[1]>z0+.001),[-.728*k,z0]],T0=K.shape.tess([q.map(e=>[e[0],e[1]])]),s=m.n;for(const e of q)m.v(e[0],y,e[1],0,up?1:-1,0,e[0],e[1]);for(let i=0;i<T0.length;i+=3)up?m.tri(s+T0[i],s+T0[i+2],s+T0[i+1]):m.tri(s+T0[i],s+T0[i+1],s+T0[i+2])};
  m.set(M.GLOSS,Cw);const Gb=[[.7303,.30],...G.slice(1,-1),[-.728,.30]],body=(y0,y1,k0=1,k1=1)=>{const n=Gb.length,s=m.n;for(let i=0;i<n;i++){const a=Gb[max(0,i-1)],b=Gb[min(n-1,i+1)],L=hypot(b[0]-a[0],b[1]-a[1])||1,X=(b[1]-a[1])/L,Z=-(b[0]-a[0])/L,p=Gb[i];m.v(p[0]*k0,y0,.8+(p[1]-.8)*k0,X,0,Z,i*.05,y0);m.v(p[0]*k1,y1,.8+(p[1]-.8)*k1,X,0,Z,i*.05,y1)}for(let i=0;i<n-1;i++){const v=s+i*2;m.tri(v,v+3,v+2);m.tri(v,v+1,v+3)}};
  body(.62,.93);body(.93,.945,1.0,1.012);body(.945,.968,1.012,1.012);body(.968,.975,1.012,1.004);cap(.975,1.004,.30,1,0x2a211c,M.SMOOTH);m.set(M.GLOSS,Cw);cap(.62,1,0,0,0x120b08);
  // клавиатура
  m.set(M.GLOSS,Cw);for(const s of[-1,1]){m.box(s<0?-.728:.62,.62,0,s<0?-.62:.728,.80,.30,'xXYz',.5);m.push().T(s*.674,.80,.30).RY(0);m.set(M.GLOSS,Cw);const g=[];for(let i=0;i<=6;i++)g.push([-.30+i*.05,.0+.165*sin(i/6*PI/2)]);for(const x of[-.054,.054]){const s0=m.n;m.v(x,0,0,Math.sign(x),0,0,0,0);for(const[z,y]of g)m.v(x,y,z,Math.sign(x),0,0,z,y);m.v(x,.165,0,Math.sign(x),0,0,0,.165);for(let i=1;i<g.length+1;i++)x>0?m.tri(s0,s0+i,s0+i+1):m.tri(s0,s0+i+1,s0+i)}for(let i=0;i<g.length-1;i++)q4(m,[.054,g[i][1],g[i][0]],[-.054,g[i][1],g[i][0]],[-.054,g[i+1][1],g[i+1][0]],[.054,g[i+1][1],g[i+1][0]]);m.pop()}
  m.set(M.GLOSS,Cw);m.box(-.62,.62,0,.62,.70,.03,'zYZ',.5);m.box(-.62,.70,.21,.62,.96,.30,'zY',.4);m.box(-.739,.952,.292,.739,.9775,.312,'xXyYzZ',.5);m.set(M.SMOOTH,0xefe8d6);for(let i=0;i<52;i++){const x=.615-i*1.23/52;m.box(x-.0222,.70,.028,x,.724,.20,'zYxX',1)}m.set(M.GLOSS,0x0d0c0c);for(let i=0;i<51;i++){if([1,4].includes((i+5)%7))continue;const x=.615-(i+1)*1.23/52;m.box(x-.0055,.724,.085,x+.0055,.738,.20,'xXzY',1)}
  // пюпитр: резная решётка
  m.set(M.GLOSS,Cw);m.box(-.40,.975,.36,.40,.99,.62,'xXYzZ',.6);m.push().T(0,.99,.36).RX(.40);ink(m,0,[.045,.03,.025]);m.pic([.36,0,-.0015],[-.72,0,0],[0,.31,0],A('pyup'),.4);m.pic([-.36,0,.0015],[.72,0,0],[0,.31,0],A('pyup'),.4);m.pop();
  // сложенная передняя крышка
  m.set(M.SMOOTH,0x332a24);ub(m,-.70,.976,.64,.71,.995,.92,.005,.5);
  // ноги, лира
  const ng=[[0,.10],[.026,.10],[.036,.12],[.026,.145],[.024,.17],[.040,.185],[.028,.20],[.036,.24],[.054,.31],[.070,.385],[.076,.425],[.058,.455],[.050,.47],[.080,.49],[.094,.52],[.090,.55],[.070,.565],[.098,.585],[.100,.62]];for(const[x,z]of[[.60,.17],[-.60,.17],[.30,1.33]]){m.push().T(x,0,z);m.set(M.GLOSS,Cw);m.lathe(ng,18);m.set(M.COPPER,0xb9923f);m.lathe([[0,.055],[.014,.055],[.018,.075],[.024,.10],[0,.101]],10);m.push().T(0,.028,.008).RZ(PI/2);m.lathe([[0,-.012],[.028,-.012],[.028,.012],[0,.012]],12);m.pop();m.pop()}
  m.set(M.GLOSS,Cw);for(const s of[-1,1])m.tube([[s*.085,.62,.34],[s*.055,.45,.34],[s*.075,.28,.34],[s*.06,.13,.34]],.018,6);ub(m,-.12,.06,.26,.12,.13,.42,.01,1);m.set(M.COPPER,0xb9923f);for(const s of[-.04,.04])ub(m,s-.016,.07,.14,s+.016,.082,.27,.004,1)},FL));
 // круглый табурет на гнутых ножках
 P('gost',m=>at(m,-12.05,1.70,0,()=>{m.set(M.GLOSS,0x1c110e);m.lathe([[0,.445],[.17,.445],[.188,.46],[.188,.485],[.17,.50],[0,.502]],22);m.cyl(0,.2,0,.026,.25,10,.03);for(let k=0;k<4;k++){const a=k*PI/2+.6,c=cos(a),s=sin(a);m.tube([[c*.02,.30,s*.02],[c*.12,.33,s*.12],[c*.155,.22,s*.155],[c*.10,.12,s*.10],[c*.16,.03,s*.16],[c*.205,.012,s*.205]],t=>.017-.005*t,6)}}));
 // стул с подушками и стопка подушек
 const podu=(m,w,d,h,s)=>{m.set(M.LEATHER,mx(0x37373a,0x4e4b47,h2(s,3)));const R=[[.04,.86],[.22,.97],[.5,1],[.78,.97],[.95,.87],[1.04,.62],[1.06,.30],[.98,.05]].map(([y,k])=>sup(y*h,w/2*k,d/2*k,.42,22));loft(m,R);m.set(M.SMOOTH,0x202022);for(const x of[-.28,.28])for(const z of[-.25,.25])m.sphere(x*w,h*1.0,z*d,.012,6)};
 P('gost',m=>{at(m,-15.90,2.72,90,()=>{stul(m,0x5a2416);for(let k=0;k<4;k++){m.push().T(.01*(k%2),.47+k*.075,.02).RY(.08*(h2(k,1)-.5));podu(m,.40,.38,.082,k);m.pop()}});at(m,-15.88,3.15,90,()=>{for(let k=0;k<12;k++){m.push().T(.02*(h2(k,7)-.5),k*.088,.03*(h2(k,8)-.5)).RY(.14*(h2(k,9)-.5));podu(m,.36,.44,.094,k+9);m.pop()}})});
 // угловая изразцовая печь
 const izr=(m,L,rows,nc,o={})=>{let y=rows[0];const c0=o.c??0x8f8464,TON=[0x8f8464,0x81775a,0x978c6e,0xaaa28a,0x857655,0x71664a,0x96855f,0xb5ae9b,0x8a8167];for(let j=0;j<rows.length-1;j++){const h=rows[j+1]-rows[j],w=L/nc,g=.0022;for(let i=0;i<nc;i++){if(o.skip?.(i,j))continue;const x=L*i/nc,n=h2(i*7+(o.s??0),j*3+1),c=mx(c0,mx(TON[floor(n*8.99)],0x7e7353,h2(i+4,j*5+(o.s??0))*.25),.92),b=.006,X0=x+g,X1=x+w-g,Y0=rows[j]+g,Y1=rows[j+1]-g;m.set(M.GLOSS,c);m.quad([X0+b,Y0+b,.004],[X1-X0-2*b,0,0],[0,Y1-Y0-2*b,0],.12);m.set(M.GLOSS,sh(c,.10));q4(m,[X0+b,Y1-b,.004],[X1-b,Y1-b,.004],[X1,Y1,0],[X0,Y1,0]);q4(m,[X0,Y0,0],[X1,Y0,0],[X1-b,Y0+b,.004],[X0+b,Y0+b,.004]);q4(m,[X0,Y0,0],[X0+b,Y0+b,.004],[X0+b,Y1-b,.004],[X0,Y1,0]);q4(m,[X1-b,Y0+b,.004],[X1,Y0,0],[X1,Y1,0],[X1-b,Y1-b,.004])}}m.set(M.SMOOTH,0x4d3f2a);m.quad([0,rows[0],-.02],[L,0,0],[0,rows[rows.length-1]-rows[0],0],.5)};
 const venok=(m,x,y,r=.115)=>{m.push().T(x,y,.004);m.set(M.GLOSS,0x958a6c);m.push().RX(PI/2);m.lathe([[.078,0],[.086,.016],[.074,.020],[.058,.006],[0,.001]],20);m.pop();for(const s of[-1,1])for(let k=0;k<11;k++){const a=-PI/2+s*(.12+k*.255);for(const e of[-1,1]){m.push().T(cos(a)*r,sin(a)*r,.008).RZ(a+PI/2*s+e*.55*1).T(.014,0,.004);m.S(1,.42,.36);m.set(M.GLOSS,mx(0x887d60,0xaba186,h2(k,e+3)));m.sphere(0,0,0,.030,6);m.pop()}}m.set(M.GLOSS,0xa29878);for(const s of[-1,1])m.tube([[0,-r,.012],[s*.05,-r-.022,.014],[s*.085,-r-.008,.01]],.008,5);m.pop()};
 const wal=(m,p,q,f)=>{/* лицом направо по ходу p→q */const L=hypot(q[0]-p[0],q[1]-p[1]);m.push().T(p[0],FL,p[1]).RY(atan2(-(q[1]-p[1]),q[0]-p[0]));f(L);m.pop()};
 P('gost',m=>{const PA=[[-10.10,6.80],[-10.43,6.78],[-11.24,7.50],[-11.25,7.83]],R=[.12,.36,.60,.86,1.08,1.30,1.52,1.87,2.10];
  wal(m,PA[1],PA[2],L=>{const w=L/6;izr(m,L,R,6,{s:3,skip:(i,j)=>j===6&&(i===2||i===3)||j===2&&(i===2||i===3)});for(const x of[w,L-w]){venok(m,x,1.695)}
   // ниша с аркой
   const x0=2*w+.012,x1=4*w-.012,cx=L/2,r=(x1-x0)/2,ys=1.66,yb=1.52,d=.13,n=12;m.set(M.GLOSS,0x716850);m.quad([x0,yb,-d],[x1-x0,0,0],[0,ys-yb+r,0],.1);m.set(M.GLOSS,0x887e62);m.quad([x0,yb,0],[0,0,-d],[0,ys-yb,0],.1);m.quad([x1,yb,-d],[0,0,d],[0,ys-yb,0],.1);m.quad([x0,yb,0],[x1-x0,0,0],[0,0,-d],.1);for(let i=0;i<n;i++){const a=PI-PI*i/n,b=PI-PI*(i+1)/n,p=[cx+cos(a)*r,ys+sin(a)*r],q=[cx+cos(b)*r,ys+sin(b)*r];m.set(M.GLOSS,0x7a7055);q4(m,[p[0],p[1],0],[p[0],p[1],-d],[q[0],q[1],-d],[q[0],q[1],0]);m.set(M.GLOSS,0x958a6c);q4(m,[p[0],p[1],.004],[q[0],q[1],.004],[q[0],1.868,.004],[p[0],1.868,.004])}m.quad([2*w,yb,.004],[.012,0,0],[0,.35,0],.2);m.quad([x1,yb,.004],[.012,0,0],[0,.35,0],.2);m.set(M.GLOSS,0xa29878);const g=[];for(let i=0;i<=n;i++){const a=PI*i/n;g.push([cx+cos(a)*(r+.006),ys+sin(a)*(r+.006),.006])}m.tube(g,.008,5);
   // топка
   const a0=2*w+.004,a1=4*w-.004;m.set(M.METAL,0x2a2521);m.box(a0,.602,0,a1,.858,.012,'xXyYZ',.3);m.set(M.METAL,0x37302a);ub(m,a0+.05,.64,.012,a1-.05,.82,.028,.006,.4);m.set(M.COPPER,0x8c6a34);m.sphere(a1-.075,.73,.04,.014,8);m.set(M.METAL,0x1b1816);for(const y of[.67,.79])m.box(a0+.03,y-.012,.012,a0+.06,y+.012,.036,'xXyYZ',1)});
  wal(m,PA[0],PA[1],L=>{izr(m,L,R,2,{s:11});venok(m,L/2,1.695,.10)});wal(m,PA[2],PA[3],L=>{izr(m,L,R,2,{s:17});venok(m,L/2,1.695,.10);m.set(M.METAL,0x231f1b);m.box(L/2-.05,1.93,.004,L/2+.05,2.03,.014,'xXyYZ',1)});
  m.push().T(0,FL,0);m.set(M.GLOSS,0x4a2420);poyas(m,PA,[[.012,0],[.012,.115],[0,.125]]);m.set(M.GLOSS,0x8f8464);poyas(m,PA,[[.004,2.10],[.010,2.11],[.006,2.13],[.018,2.20],[.052,2.28],[.095,2.335]]);m.set(M.GLOSS,0xa29878);poyas(m,PA,[[.095,2.335],[.115,2.345],[.120,2.375],[.105,2.385]]);m.set(M.SMOOTH,0x8f7d5e);const t=[[-10.02,6.67],[-10.47,6.66],[-11.35,7.45],[-11.36,7.90],[-10.02,7.90]],s=m.n;for(const e of t)m.v(e[0],2.385,e[1],0,1,0,e[0],e[1]);for(let i=1;i<t.length-1;i++)m.tri(s,s+i,s+i+1);m.pop()});
 stoj('gost',-11.75,7.45,.6,1,2.6);
 // вечер у печи, по кадрам записи 28.03.2026: стулья, пустые рамы под стеклом на чёрных ножках, колонка, табурет с ноутбуком
 P('gost',m=>{for(const[X,Z,d]of VECHER)at(m,X,Z,d,()=>stul(m,0x351c12));
  at(m,-10.37,5.46,270,()=>{const b=(x0,y0,x1,y1,z,f='xXyYzZ')=>m.box(x0,y0,-z,x1,y1,z,f,.4),W=.385,B=.066,H=[.86,2.02];   // верх рам на записи не виден — догадка
   for(const s of[-1,1]){const c=s*.405;m.set(M.SMOOTH,0x7a5b47);b(c-W,H[0],c+W,H[0]+B,.034);b(c-W,H[1]-B,c+W,H[1],.034);b(c-W,H[0]+B,c-W+B,H[1]-B,.034,'xXzZ');b(c+W-B,H[0]+B,c+W,H[1]-B,.034,'xXzZ');m.glass=true;m.set(M.GLASS,0xe6eeee,.10);m.quad([c-W+B,H[0]+B,0],[2*(W-B),0,0],[0,H[1]-H[0]-2*B,0],9);m.glass=false;m.set(M.METAL,0x141416);b(s*.755-.019,.012,s*.755+.019,H[0],.010,'xXzZ');m.box(s*.755-.03,0,-.17,s*.755+.03,.012,.17,'xXYzZ',1)}});
  at(m,-10.60,6.44,304,()=>{m.set(M.SMOOTH,0x131314);ub(m,-.125,.66,-.11,.125,.95,.10,.012,.5);m.set(M.METAL,0x1c1c1e);m.quad([-.108,.68,.1015],[.216,0,0],[0,.25,0],.5);m.set(M.METAL,0x161617);m.cyl(0,.02,0,.015,.64,8);for(let k=0;k<3;k++){const a=k*TAU/3+.4;m.tube([[0,.30,0],[cos(a)*.23,.012,sin(a)*.23]],.009,6)}});
  // табурет: сиденье, четыре ноги враспор, проножки; на нём закрытый ноутбук в наклейках (наклейки свои)
  at(m,-11.06,5.70,300,()=>{const L=[[-1,-1],[1,-1],[1,1],[-1,1]],q=(s,y)=>[s[0]*(.125+.035*(1-y/.43)),y,s[1]*(.125+.035*(1-y/.43))];m.set(M.WOOD,0xa9693b);ub(m,-.17,.43,-.17,.17,.458,.17,.008,1);m.set(M.WOOD,0x9a5c32);for(const s of L)m.tube([q(s,0),q(s,.43)],.017,4);for(let i=0;i<4;i++){const y=i%2?.13:.20;m.tube([q(L[i],y),q(L[(i+1)%4],y)],.011,4);const a=q(L[i],.40),b=q(L[(i+1)%4],.40);m.tube([a,b],.014,4)}
   m.push().T(-.03,.459,.05).RY(.22);m.set(M.SMOOTH,0x2c2e31);ub(m,-.165,0,-.115,.165,.017,.115,.006,1);[[-.10,-.05,.05,.034,0xd8b23a,.3],[-.02,-.06,.036,.036,0xb5342c,-.2],[.07,-.045,.06,.04,0xe9e4d6,.1],[.12,.03,.034,.05,0x3f7f8c,.4],[.03,.045,.07,.034,0xe0e0dc,-.15],[-.07,.05,.044,.044,0x4f8a4a,.25],[-.125,.02,.03,.05,0xf0eee6,-.3],[.0,.0,.05,.03,0x1d1f22,.0]].forEach(([x,z,w,d,c,a],i)=>{m.push().T(x,.0174+i*.0002,z).RY(a).RX(-PI/2);m.set(M.SMOOTH,c);m.quad([-w/2,-d/2,0],[w,0,0],[0,d,0],1);m.pop()});m.pop()});
  // бутылка воды у печки
  m.push().T(-11.02,FL,6.86);m.glass=true;m.set(M.GLASS,0xd6e6ea,.22);m.lathe([[.030,0],[.033,.01],[.033,.13],[.030,.15],[.012,.19],[.012,.20]],14);m.glass=false;m.set(M.SMOOTH,0xb9d3dc);m.cyl(0,.03,0,.0315,.085,14);m.set(M.SMOOTH,0x3a6ea8);m.cyl(0,.20,0,.0135,.016,10);m.pop()});
 // дырки дымохода и чугунный веер
 onP('gost',[-12.6,7.83],m=>{for(const y of[2.18,2.38]){m.set(M.SMOOTH,0x0c0a08);m.box(-.055,y,.0,.055,y+.10,.003,'Z',1);nak(m,'krug',0,y-.05,.2,.2,{md:0,c:0x2c241a,s:30,z:.0045})}nak(m,'veer',-.3,2.72,.21,.21)});onP('gost',[-12.9,7.83],m=>nak(m,'veer',0,2.72,.21,.21));
 // длинная чёрная витрина-стол вдоль западной стены
 onP('gost',[-16.15,4.68],m=>{const x0=-1.32,x1=1.32;m.set(M.SMOOTH,BLK);m.box(x0,0,0,x1,.98,.35,'xXZ',.4);m.box(x0,.98,0,x1,1.05,.02,'xXYZ',.5);m.box(x0,.98,.33,x1,1.05,.35,'xXYzZ',.5);for(let i=0;i<=4;i++){const x=lerp(x0,x1-.02,i/4);m.box(x,.98,.02,x+.02,1.05,.33,'xXY',.6)}m.set(M.SMOOTH,0x2b2824);m.quad([x0,.985,.35],[x1-x0,0,0],[0,0,-.35],.3);const L=['list1','kniga','list3','foto2'];L.forEach((n,i)=>{const cx=x0+.33+i*.655,h=n==='kniga'?.2:.22,w=h*AP(n);m.push().T(cx,.989,.18).RX(-PI/2);m.set(M.ATLAS,[1,1,1]);m.pic([-w/2,-h/2,0],[w,0,0],[0,h,0],A(n),.4);m.pop()});m.glass=true;m.set(M.GLASS,0xe2eaea,.09);m.quad([x0,1.047,.35],[x1-x0,0,0],[0,0,-.35],9);m.glass=false;for(const x of[-.66,.66]){duga(m,x,1.05,.05,1);m.light(x,1.07,.30,0xffd9a2,.8,.03)}});
 rama('gost',[-16.15,6.72],'port',1.62,.52,.68,{pas:.08,c:0x34373a,pc:0xc6b69b,et:1});
 P('gost',m=>{m.set(M.METAL,0x161618);m.push().T(-10.30,FL,1.79);m.box(-.12,0,-.12,.12,.012,.12,'xXYzZ',1);m.cyl(0,.01,0,.014,.9,8);ub(m,-.05,.86,-.04,.05,.95,.04,.01,1);m.pop()});

 // ─── столовая ───
 stoj('stol',-16.52,1.05,1,-1,5.2);prish('stol',[-20.2,7.94],3.02,3.2);
 vitr('stol',[-16.32,3.20],'list2',.22,.30,{i:1.1});vitr('stol',[-16.32,6.90],'foto1',.30,.39);
 P('stol',m=>at(m,-16.57,5.70,270,()=>{m.set(M.SMOOTH,BLK);m.box(-.4,0,-.25,.4,.86,.25,'xXzZ',.4);m.box(-.4,.86,-.25,.4,.9,.25,'xXzZY',.4);m.set(M.SMOOTH,0x2b2824);m.quad([-.36,.901,.21],[.72,0,0],[0,0,-.42],.3);m.push().T(-.12,.903,0).RX(-PI/2);m.set(M.ATLAS,[1,1,1]);m.pic([-.17,-.12,0],[.34,0,0],[0,.24,0],A('kniga'),.4);m.pop();m.push().T(.22,.903,0).RX(-PI/2).RZ(.1);m.pic([-.08,-.11,0],[.16,0,0],[0,.22,0],A('list3'),.4);m.pop();duga(m,.28,.9,-.2);m.light(.28,.94,.05,0xffd9a2,.9,.03)}));
 P('stol',m=>{m.set(M.SMOOTH,BLK);m.push().T(-17.2,FL,7.72);m.box(-.35,.80,-.22,.35,.85,.20,'xXyYzZ',.4);for(const x of[-.33,.29])for(const z of[-.2,.15])m.box(x,0,z,x+.04,.8,z+.04,'xXzZ',.6);
  // чемодан: в похожем друг спас рукописи (место на снимках не найдено — догадка)
  m.set(M.LEATHER,0x6a4326);ub(m,-.25,.85,-.16,.25,1.01,.14,.02,.4);m.set(M.METAL,0x8d7a4c);for(const x of[-.15,.15])m.box(x-.02,.93,.14,x+.02,.97,.147,'xXyYZ',1);m.set(M.LEATHER,0x3f2715);m.tube([[-.06,.95,.142],[-.05,.95,.175],[.05,.95,.175],[.06,.95,.142]],.008,6);for(const x of[-.17,.17])m.box(x-.012,.851,-.163,x+.012,1.0125,.1425,'YzZ',1);m.pop()});
 onP('stol',[-17.97,7.94],m=>{m.set(M.ATLAS,[1,1,1]);m.pic([-.225,1.39,.02],[.45,0,0],[0,.62,0],A('port'),.3);m.set(M.SMOOTH,0xd8cfb8);m.box(-.225,1.39,0,.225,2.01,.0195,'xXyY',1);m.set(M.ATLAS,[1,1,1]);m.pic([-.06,1.2,.004],[.12,0,0],[0,.075,0],A('etik'),1)});
 onP('stol',[-17.7,7.94],m=>{m.set(M.SMOOTH,0x090706);m.push().T(0,.38,.004);const g=[];for(let i=0;i<12;i++)g.push([cos(i/12*TAU)*.06,sin(i/12*TAU)*.06]);m.fan(g,0);m.pop();nak(m,'krug',0,.24,.28,.28,{md:0,c:0x4a3c2a,s:20,z:.0035})});onP('stol',[-16.72,7.94],m=>nak(m,'veer',0,2.8,.21,.21));
 znak('stol',-19.12,7.76,190,'cif6');
 P('stol',m=>{at(m,-17.15,1.35,200,()=>stul(m,0x5a2416));at(m,-18.5,1.1,175,()=>stul(m,0x6b5a40));at(m,-19.35,1.15,170,()=>stul(m,0x5a2416))});

 // ─── комната 7 ───
 prish('vved',[-20.75,8.04],3.02,7.5);
 onP('vved',[-21.40,8.04],m=>{m.set(M.SMOOTH,0x857a72);m.box(-.225,0,0,.225,1.21,.32,'xXYZ',.4);m.set(M.SMOOTH,0x3a2a1c);m.box(-.10,1.213,.10,.02,1.216,.13,'xXY',1);m.set(M.COPPER,0x9a8f7a);m.cyl(.09,1.211,.17,.018,.006,8);m.cyl(.09,1.217,.17,.007,.035,6,.009);m.sphere(.09,1.262,.17,.007,6);m.glass=true;m.set(M.GLASS,0xe6eeee,.10);const b=[-.2,1.21,.02,.2,1.5,.30];m.box(...b,'xXYZz',9);m.glass=false});
 onP('vved',[-24.16,8.04],m=>{m.set(M.ATLAS,[1,1,1]);m.pic([-.10,1.55,.02],[.18,0,0],[0,.25,0],A('list1'),.4);m.set(M.METAL,0x1b1b1d);for(const[x,y]of[[-.18,1.50],[.18,1.50],[-.18,1.84],[.18,1.84]]){m.push().T(x,y,0).RX(PI/2);m.lathe([[0,.034],[.007,.034],[.007,0]].reverse(),8);m.pop()}m.glass=true;m.set(M.GLASS,0xe6eeee,.10);m.quad([-.2,1.48,.03],[.4,0,0],[0,.38,0],9);m.glass=false;m.set(M.SMOOTH,0x141416);m.push().T(0,.8,0).RX(PI/2);m.lathe([[0,.03],[.03,.03],[.04,0]].reverse(),14);m.pop()});
 P('vved',m=>mbox(m,M.SMOOTH,0x1c1c1e,-20.95,FL,1.42,-20.63,FL+.4,1.72,'xXYzZ',.5));

 // ─── передняя ───
 rama('per',[-15.32,10.31],'silu',1.75,.27,.34,{et:1});rama('per',[-12.02,8.61],'ram2',1.62,.50,.42,{pas:.06,pc:0x8f8574,et:2});rama('per',[-12.0,10.91],'plosh',1.62,.38,.29,{pas:.04,pc:0x8b8374,et:1});
 onP('per',[-15.32,9.95],m=>{m.set(M.SMOOTH,0x080605);m.push().T(0,1.62,.005);const g=[];for(let i=0;i<14;i++)g.push([cos(i/14*TAU)*.042,sin(i/14*TAU)*.036]);m.fan(g,0);m.pop();nak(m,'krug',0,1.53,.17,.17,{md:0,c:0x5a4228,s:16})});
 P('per',m=>{m.push().T(-11.47,FL,10.72);m.set(M.GLOSS,0xb8201a);m.lathe([[0,0],[.072,0],[.078,.02],[.078,.42],[.06,.47],[.028,.49],[.028,.51]],16);m.set(M.METAL,0x1a1a1b);m.cyl(0,.51,0,.022,.05,10);m.tube([[0,.545,0],[-.07,.565,.02]],.008,5);m.tube([[0,.53,0],[.06,.52,.03],[.085,.36,.05],[.088,.16,.05]],.011,6);m.set(M.SMOOTH,0xe9e4d4);m.box(-.05,.18,-.0785,.05,.32,-.0775,'z',1);m.pop()});
 onP('per',[-11.36,10.56],m=>{m.set(M.SMOOTH,0xb8201a);ub(m,-.045,1.46,0,.045,1.55,.045,.008,1);m.set(M.SMOOTH,0xefebe0);m.box(-.028,1.477,.045,.028,1.533,.0465,'Z',1);m.set(M.SMOOTH,0x1a1a1b);m.cyl(0,1.505,.044,.0001,.0001,4)});
 prish('per',[-13.0,8.61],3.0,3.4);prish('per',[-15.32,10.72],3.0,2.4);

 // ─── комната девочек: стеллаж 20×13 во всю восточную стену ───
 onP('dev',[-11.28,13.32],m=>{const c=BLK,n=20,k=13,s=.22,x0=-2.2,y0=.19,d=.20,t=.012;const SC=[[1,7,5,4],[2,2,5,4],[7,7,6,4],[8,2,5,4],[14,7,5,4],[14,2,5,4]],pu=(i,j)=>SC.some(([a,b,w,h])=>i>=a&&i<a+w&&j>=b&&j<b+h);m.set(M.SMOOTH,c);for(let i=0;i<=n;i++){const x=x0+i*s;for(let j=0;j<k;j++)if(!(pu(i-1,j)&&pu(i,j)))m.box(x-t/2,y0+j*s-t/2,0,x+t/2,y0+(j+1)*s+t/2,d,'xXZ',.3)}for(let j=0;j<=k;j++){const y=y0+j*s;for(let i=0;i<n;i++)if(!(pu(i,j-1)&&pu(i,j)))m.box(x0+i*s,y-t/2,0,x0+(i+1)*s,y+t/2,d,'yYZ',.3)}
  // шесть утопленных щитов с раскрытыми книжками
  let q=0;for(const[a,b,w,h]of SC){const X=x0+a*s,Y=y0+b*s,Wd=w*s,H=h*s;m.set(M.SMOOTH,0x1f1f22);m.box(X-.006,Y-.006,0,X+Wd+.006,Y+H+.006,d-.02,'xXyYZ',.3);for(let e=0;e<w;e++)for(let f=0;f<2;f++){if(h2(e+q*3,f*5+q)<.42)continue;const r=A('detki'),b0=floor(h2(e*3+q,f+q*7)*8),big=h2(e+q,f*9+3)<.28,cx=X+(e+.5)*Wd/w,cy=Y+H*(f?.73:.27),hh=big?.17:.23,ww=big?hh*AP('kniga'):hh*.85;m.set(M.ATLAS,[1,1,1]);m.push().T(cx,cy,d-.017).RZ(.05*(h2(e,f+q)-.5));const rr=big?A(h2(q,e)<.5?'kniga':'list2'):[lerp(r[0],r[2],(b0%4+.10)/4),lerp(r[1],r[3],((b0>>2)+.035)/2),lerp(r[0],r[2],(b0%4+.90)/4),lerp(r[1],r[3],((b0>>2)+.965)/2)];m.pic([-ww/2,-hh/2,0],[ww,0,0],[0,hh,0],rr,.4);m.pop()}m.glass=true;m.set(M.GLASS,0xe6ecec,.05);m.quad([X,Y,d-.004],[Wd,0,0],[0,H,0],9);m.glass=false;q++}
  // книги и коробки в свободных ячейках
  for(let i=0;i<n;i++)for(let j=0;j<k;j++){if(SC.some(([a,b,w,h])=>i>=a&&i<a+w&&j>=b&&j<b+h)||h2(i*3,j*11)>.16)continue;let x=x0+i*s+.012;while(x<x0+(i+1)*s-.04&&h2(floor(x*99),j)<.9){const w=.012+.02*h2(floor(x*77),j+3),h=.13+.06*h2(floor(x*55),j+5);m.set(M.SMOOTH,[0xa8472f,0xcdb98a,0x3f6470,0x6b6f4a,0x8a6a3a,0x9aa7a8][floor(h2(floor(x*33),j+9)*6)]);m.box(x,y0+j*s+.006,.03,x+w,y0+j*s+.006+h,.17,'xXYZ',.4);x+=w+.001}}});
 znak('dev',-12.50,11.31,176,'cif3');
 // деревянная клетка на зелёном табурете (чижи — в play.js)
 P('dev',m=>{m.push().T(-13.02,FL,15.17);m.set(M.SMOOTH,0x3f7a4c);ub(m,-.17,.42,-.17,.17,.45,.17,.008,1);for(const a of[-1,1])for(const b of[-1,1])m.box(a*.14-.018,0,b*.14-.018,a*.14+.018,.42,b*.14+.018,'xXzZ',.6);m.box(-.14,.17,-.135,.14,.2,-.115,'yYzZ',1);m.box(-.14,.17,.115,.14,.2,.135,'yYzZ',1);
  m.set(M.WOOD,0xb8986c);m.box(-.175,.45,-.175,.175,.475,.175,'xXYzZ',.6);m.box(-.175,.90,-.175,.175,.915,.175,'xXyYzZ',.6);for(const a of[-1,1])for(const b of[-1,1])m.box(a*.165-.009,.475,b*.165-.009,a*.165+.009,.90,b*.165+.009,'xXzZ',.6);m.set(M.METAL,0x8d8168);for(let i=1;i<14;i++)for(const s of[-1,1]){const u=-.165+i*.33/14;m.tube([[u,.475,s*.165],[u,.9,s*.165]],.0018,3);m.tube([[s*.165,.475,u],[s*.165,.9,u]],.0018,3)}m.set(M.WOOD,0x8c6e48);m.tube([[-.16,.62,-.04],[.16,.62,-.04]],.006,5);m.tube([[-.16,.75,.06],[.16,.75,.06]],.006,5);m.set(M.SMOOTH,0xe8e2d2);m.cyl(.11,.475,.11,.03,.03,10);m.set(M.METAL,0x6b5c44);m.tube([[0,.915,0],[0,.95,0],[.02,.965,0]],.004,4);m.pop()});
 P('dev',m=>{m.set(M.SMOOTH,0x141416);m.push().T(-11.42,FL+3.08,15.40);m.sphere(0,0,0,.055,10);m.tube([[0,0,0],[.06,.05,.06]],.012,5);m.pop()});
 onP('dev',[-12.95,11.09],m=>0);prish('dev',[-15.26,12.99],3.0,3.6);prish('dev',[-13.4,11.09],3.0,2.4);

 // ─── спальня ───
 vitr('spal',[-18.91,13.21],'foto3',.16,.21);vitr('spal',[-18.91,11.75],'list1',.24,.33);vitr('spal',[-15.45,13.11],'list3',.22,.30);vitr('spal',[-15.45,11.65],'list2',.22,.30);
 // щит поперёк стены со сквозным окошком
 P('spal',m=>at(m,-15.65,12.295,180,()=>{const c=BLK;m.set(M.SMOOTH,c);m.box(-.2,0,-.075,.2,1.34,.075,'xXzZY',.45);m.box(-.2,1.875,-.075,.2,2.0,.075,'xXyYzZ',.45);for(const s of[-1,1])m.box(s<0?-.2:.178,1.34,-.075,s<0?-.178:.2,1.875,.075,'xXzZ',.45);m.push().T(0,1.47,0).RX(-.9);m.set(M.ATLAS,[1,1,1]);m.pic([-.14,-.1,.002],[.28,0,0],[0,.2,0],A('kniga'),.4);m.set(M.SMOOTH,0x7a3b2a);m.box(-.145,-.105,-.012,.145,.105,.001,'xXyYz',1);m.pop();duga(m,0,2.0,-.03);m.light(0,2.03,.2,0xffd9a2,.7,.03)}));
 // белая глазурованная печь со скруглённым углом
 P('spal',m=>{const PA=[[-18.91,10.98],[-18.70,10.98],[-18.50,10.86],[-18.33,10.71],[-18.17,10.55],[-18.07,10.42],[-18.03,10.26],[-18.03,9.96]],R=[.14,.40,.66,.92,1.18,1.44,1.70,1.96,2.22,2.48,2.74,2.94];for(let i=0;i<PA.length-1;i++)wal(m,PA[i],PA[i+1],L=>izr(m,L,R,1,{s:i*5,c:0xe6e4dc,c2:0xf1f0ea,c3:0xd2cfc4}));m.push().T(0,FL,0);m.set(M.GLOSS,0xdcd9cf);poyas(m,PA,[[.03,0],[.03,.12],[0,.14]]);poyas(m,PA,[[0,2.94],[.03,2.95],[.02,2.99],[.05,3.05],[.09,3.10],[.09,3.17]]);m.pop();wal(m,PA[3],PA[4],L=>{m.set(M.METAL,0x4a4742);m.box(L/2-.09,.50,.004,L/2+.09,.70,.02,'xXyYZ',1)});for(let k=0;k<9;k++){const t=k/8,i=min(6,floor(t*7)),f=t*7-i,a=PA[i],b=PA[min(7,i+1)],x=lerp(a[0],b[0],f),z=lerp(a[1],b[1],f);m.set(M.GLOSS,0xe9e6dc);m.sphere(x+.01,FL+2.86-.05*sin(t*PI*3)**2,z+.01,.032,8)}});
 P('spal',m=>at(m,-15.74,10.28,235,()=>stul(m,0x3f2417)));
 prish('spal',[-16.2,9.96],3.0,3.4);prish('spal',[-18.91,14.4],3.02,3.4);

 // ─── кабинет ───
 vitr('kab',[-21.67,12.55],'foto2',.36,.265);vitr('kab',[-21.67,13.15],'foto3',.20,.26);vitr('kab',[-19.08,12.40],'list2',.21,.29);
 P('kab',m=>{at(m,-21.40,14.82,100,()=>stul(m,0x4a2a1a));m.push().T(-21.41,FL,10.39);m.set(M.SMOOTH,0xa88a68);m.box(-.19,0,-.19,.19,1.1,.19,'xXYzZ',.4);m.set(M.GLOSS,0xe9ece9);m.push().T(0,1.1,0);m.lathe([[0,0],[.045,0],[.05,.01],[.035,.03],[.07,.10],[.085,.16],[.07,.22],[.035,.26],[.03,.29],[.048,.31],[.044,.312],[.02,.28],[0,.28]],18);m.set(M.GLOSS,0x3f5f94);for(let k=0;k<8;k++){const a=k/8*TAU;m.sphere(cos(a)*.079,.16,sin(a)*.079,.012,5)}m.pop();m.glass=true;m.set(M.GLASS,0xe6eeee,.09);m.box(-.17,1.1,-.17,.17,1.5,.17,'xXYzZ',9);m.glass=false;m.pop()});
 prish('kab',[-20.0,10.09],3.0,3.2);prish('kab',[-21.67,14.2],3.0,2.6);

 // ─── коридор и проход ───
 P('kor',m=>{m.set(M.WOOD,0x5b4630);m.box(-16.95,FL+2.95,8.62,-16.75,FL+3.16,9.90,'xXyY',.4);m.set(M.WOOD,0x3f3022);m.box(-24.72,FL+2.72,8.28,-24.52,FL+2.92,9.98,'xXyY',.4);m.box(-24.0,FL+2.98,8.62,-23.84,FL+3.55,9.9,'xXy',.4)});
 onP('kor',[-15.52,9.18],m=>{m.set(M.SMOOTH,0x101112);ub(m,-.16,3.06,0,.16,3.20,.07,.008,1);m.set(M.ATLASLIT,[1,1,1],.35);m.pic([-.14,3.08,.0715],[.28,0,0],[0,.10,0],A('vyhod'),1)});
 // чёрная доска с цифрами у поворота
 onP('kor',[-24.55,8.30],m=>{m.push().RX(-.03);m.set(M.SMOOTH,0x17171a);m.box(-.40,.08,.02,.40,1.98,.06,'xXyYZ',.4);m.set(M.SMOOTH,0x2a2a2e);const zif=(t,x,y)=>{m.push().T(x,y,.06);K.shape.letters(m,t,.22,.13,.018);m.pop()};[['3',-.16,1.62],['2',0,1.60],['1',.12,1.56],['8',.27,1.66],['4',-.29,1.34],['5',-.12,1.28],['6',.06,1.30],['7',.22,1.26]].forEach(q=>zif(...q));m.pop()});
 // люк дымохода и кирпичная перемычка
 onP('kor',[-21.3,8.65],m=>{m.set(M.METAL,0x2a2725);m.box(-.10,2.3,0,.10,2.6,.015,'xXyYZ',1);m.set(M.METAL,0x1b1918);ub(m,-.075,2.33,.015,.075,2.57,.024,.004,1);m.set(M.ATLAS,[.16,.16,.16]);m.pic([-.05,1.45,.004],[.10,0,0],[0,.065,0],A('etik'),1)});
 onP('kor',[-22.78,8.65],m=>{m.set(M.BRICK,0x9a5a44);m.box(-.62,3.085,0,.62,3.30,.006,'xXyYZ',.3)});
 rama('proh',[-27.1,13.05],'ram1',1.62,.52,.60,{pas:.03,pc:0x1c1b1a});rama('proh',[-26.55,11.55],'ram3',1.62,.42,.50,{pas:.03,pc:0x1c1b1a});
 onP('proh',[-26.28,10.85],m=>{bat(m,-.30,6);truba(m,[[.42,0,.08],[.42,3.5,.08]],.02);truba(m,[[-.34,.13,.12],[-1.8,.13,.09]],.014)});
 prish('kor',[-17.3,8.65],3.05,2.8);prish('kor',[-21.0,9.87],3.05,2.6);prish('kor',[-23.6,8.65],3.05,2.4);prish('proh',[-26.45,14.7],2.95,3.0);

 // ─── ванная ───
 // окошко в людскую: рама из рыжего дерева
 onP('van',[-23.02,12.77],m=>{m.set(M.WOOD,0xa8602c);for(const[a,b,c,d]of[[-.335,2.14,-.275,2.91],[.275,2.14,.335,2.91],[-.275,2.85,.275,2.91],[-.275,2.14,.275,2.2]])brus(m,a,b,c,d,-.06,.03,'xXyYZ');brus(m,-.275,2.51,.275,2.54,-.05,-.02,'yYzZ');for(const[p,q]of[[[-.275,-.02],[-.275,-.19]],[[.275,-.19],[.275,-.02]]]){m.set(M.WOOD,0x8a5a30);m.quad([p[0],2.2,p[1]],[0,0,q[1]-p[1]],[0,.65,0],.4)}m.quad([-.275,2.2,-.02],[.55,0,0],[0,0,-.17],.4);m.quad([-.275,2.85,-.19],[.55,0,0],[0,0,.17],.4);m.glass=true;m.set(M.GLASS,0xcdd6d2,.16);m.quad([-.275,2.2,-.035],[.55,0,0],[0,.65,0],9);m.glass=false;
  // голая лампа в чёрном патроне
  m.set(M.SMOOTH,0x141416);truba(m,[[.62,3.5,.012],[.62,1.98,.012],[.28,1.98,.012],[.20,1.95,.05]],.005,0x141416);m.cyl(.20,1.86,.07,.020,.075,10);m.set(M.EMIT,0xffdca0,.95);m.sphere(.20,1.825,.07,.032,10,.042);m.light(.20,1.80,.16,0xffd39a,3.4,.05)});
 // чугунная ванна с рыбками: гравий, камень, трубка насоса (рыбки — в play.js)
 P('van',m=>{m.push().T(-22.26,FL,13.88);const zc=(y,a,b,c=0)=>sup(y,a,b,.62,30,0,c);m.set(M.GLOSS,0xf0ede6);loft(m,[zc(.07,.16,.50),zc(.12,.22,.58),zc(.25,.275,.69),zc(.42,.305,.76),zc(.545,.315,.785),zc(.56,.335,.805),zc(.578,.348,.82),zc(.594,.345,.817),zc(.60,.33,.80),zc(.596,.312,.783)]);loft(m,[zc(.596,.312,.783),zc(.575,.30,.765),zc(.45,.285,.735),zc(.30,.262,.69),zc(.19,.235,.63),zc(.15,.20,.58)]);
  m.set(M.SMOOTH,0xe4dfd2);const r=zc(.150,.205,.585);{const s=m.n;m.v(0,.15,0,0,1,0,0,0);for(const p of r)m.v(...p,0,1,0,p[0],p[2]);for(let i=0;i<r.length;i++)m.tri(s,s+1+(i+1)%r.length,s+1+i)}
  for(let i=0;i<150;i++){const a=h2(i,3)*TAU,q=sqrt(h2(i,5)),x=cos(a)*q*.20,z=sin(a)*q*.57,k=.007+.010*h2(i,7);m.set(M.SMOOTH,[0xf2efe6,0xd9d3c5,0xb9b3a6,0x8f897c,0xefe9da][floor(h2(i,9)*5)]);m.push().T(x,.152+k*.3,z).RY(a);m.S(1.3,.7,1);m.sphere(0,0,0,k,5);m.pop()}
  m.set(M.STONE,0x2e2a28);m.push().T(.05,.19,-.22);m.S(1.3,.8,1);m.sphere(0,0,0,.062,9);m.pop();m.set(M.SMOOTH,0x161618);m.tube([[.36,.9,.45],[.33,.72,.42],[.25,.62,.34],[.16,.46,.22],[.12,.30,.12]],.011,6);m.cyl(.12,.24,.12,.018,.07,8);
  m.set(M.METAL,0x8b8478);for(const x of[-.2,.2])for(const z of[-.5,.5])m.tube([[x*.9,.12,z],[x*1.1,.05,z*1.02],[x*1.2,0,z*1.04]],.022,6);
  m.glass=true;m.set(M.GLASS,0xbfe0dc,.16);{const w=zc(.44,.284,.733),s=m.n;m.v(0,.44,0,0,1,0,0,0);for(const p of w)m.v(...p,0,1,0,p[0],p[2]);for(let i=0;i<w.length;i++)m.tri(s,s+1+(i+1)%w.length,s+1+i)}m.glass=false;m.pop()});
 // раковина с латунными кранами
 onP('van',[-22.94,12.77],m=>{m.set(M.GLOSS,0xf0eee8);ub(m,-.26,.80,0,.26,.93,.05,.012,.4);loft(m,[sup(.66,.12,.08,.62,26,0,.21),sup(.70,.20,.14,.62,26,0,.21),sup(.76,.245,.185,.5,26,0,.215),sup(.84,.26,.195,.4,26,0,.215),sup(.853,.262,.197,.4,26,0,.215),sup(.858,.250,.187,.4,26,0,.215)]);loft(m,[sup(.858,.250,.187,.4,26,0,.215),sup(.85,.225,.150,.5,26,0,.235),sup(.78,.20,.13,.6,26,0,.235),sup(.73,.12,.08,.7,26,0,.235)]);{const s=m.n;m.v(0,.728,.235,0,1,0,0,0);const r=sup(.73,.125,.085,.7,26,0,.235);for(const p of r)m.v(...p,0,1,0,p[0],p[2]);for(let i=0;i<r.length;i++)m.tri(s,s+1+(i+1)%r.length,s+1+i)}
  m.set(M.COPPER,0xb39248);for(const s of[-1,1]){m.cyl(s*.075,.855,.075,.016,.05,10);m.push().T(s*.075,.925,.075);m.tube([[-.03,0,0],[.03,0,0]],.007,6);m.tube([[0,0,-.03],[0,0,.03]],.007,6);m.pop();m.tube([[s*.075,.89,.075],[0,.90,.08]],.010,6)}m.tube([[0,.90,.08],[0,.94,.11],[0,.93,.16],[0,.89,.175]],.010,7);m.set(M.SMOOTH,0x1c1c1e);for(const s of[-1,1])m.tube([[s*.19,.62,.01],[s*.19,.70,.12],[s*.19,.72,.34]],.012,6);m.tube([[0,.68,.22],[0,.50,.22],[.05,.42,.18],[.10,.45,.10],[.10,.45,0]],.020,7,false)});
 // лесенка в три ступени
 P('van',m=>at(m,-23.72,13.18,180,()=>{m.set(M.WOOD,0x4b2e1c);for(const[y,z]of[[.26,.20],[.52,.0],[.78,-.2]])ub(m,-.22,y-.022,z-.12,.22,y,z+.12,.006,.5);for(const s of[-1,1]){m.tube([[s*.20,0,.34],[s*.19,.76,-.12]],.017,5);m.tube([[s*.20,0,-.34],[s*.19,.76,-.26]],.017,5);m.tube([[s*.20,.24,.26],[s*.20,.24,-.31]],.012,5);m.tube([[s*.195,.50,.10],[s*.195,.50,-.29]],.012,5)}}));
 onP('van',[-24.6,12.8],m=>nak(m,'yamy',0,1.2,.9,.6,{md:0,c:0x6d6a5c,s:40}));

 // ─── кухня: плита и раковина по снимкам до ремонта ───
 on2('kuh',2,(m,L)=>{const x0=3.22,x1=4.74,d=.56;m.set(M.SMOOTH,0x0f0e0e);m.box(x0,0,0,x1,.80,d-.01,'xXZ',.4);m.set(M.METAL,0x191716);ub(m,x0-.03,.80,0,x1+.03,.835,d+.03,.008,.4);m.set(M.METAL,0x0c0b0b);for(const[a,b]of[[.40,.28],[.95,.28],[1.28,.2]]){m.push().T(x0+a,.836,b);m.lathe([[0,0],[.03,0],[.03,.003],[.06,.003],[.06,0],[.09,0],[.09,.003],[.12,.002],[.125,0]].reverse(),20);m.pop()}m.set(M.METAL,0x5a4a38);m.tube([[x0-.03,.78,d+.05],[x1+.03,.78,d+.05]],.010,6);
  // белая плитка между чёрными дверцами
  const kaf=(a,b,y0,y1,z,nx,ny)=>{for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const w=(b-a)/nx,h=(y1-y0)/ny,c=mx(0xe9e8e2,0xcfccc1,h2(i+floor(a*9),j)*.6);m.set(M.GLOSS,c);m.quad([a+i*w+.003,y0+j*h+.003,z],[w-.006,0,0],[0,h-.006,0],.4)}};
  kaf(x0+.44,x0+.60,.06,.76,d,1,4);kaf(x0+.98,x0+1.14,.06,.76,d,1,4);kaf(x1-.12,x1-.01,.06,.76,d,1,4);m.push().T(x1,0,d).RY(PI/2);kaf(.02,d-.02,.06,.76,.002,3,4);m.pop();m.set(M.SMOOTH,0xb7b3a8);m.box(x0-.05,.835,0,x1+.62,1.22,.008,'xXYZ',.5);kaf(x0-.05,x1,.84,1.22,.010,9,2);
  m.set(M.METAL,0x1b1918);for(const[a,b,p,q]of[[.05,.40,.10,.36],[.05,.40,.42,.72],[.64,.94,.10,.36],[.64,.94,.42,.72],[1.18,1.38,.42,.72]]){ub(m,x0+a,p,d-.012,x0+b,q,d+.012,.005,.5);m.set(M.COPPER,0x8d7a4c);m.sphere(x0+b-.04,(p+q)/2,d+.024,.011,6);m.set(M.METAL,0x1b1918)}
  // чайник
  m.push().T(x0+.95,.84,.28);m.set(M.METAL,0x8f8f8c);m.lathe([[0,0],[.085,0],[.098,.02],[.095,.07],[.06,.115],[.028,.125],[0,.127]],18);m.sphere(0,.135,0,.012,8);m.tube([[.085,.05,0],[.13,.09,0],[.15,.12,0]],t=>.018-.008*t,7);m.set(M.SMOOTH,0x1a1a1b);m.tube([[-.075,.09,0],[-.06,.18,0],[.06,.18,0],[.075,.09,0]],.008,6);m.pop();
  // ниша и заглушка дымохода
  m.set(M.SMOOTH,0x2f2c28);m.box(x0+.70,1.36,.0,x0+1.02,1.47,.004,'Z',1);m.set(M.METAL,0xb9b6ab);m.push().T(x0+.35,1.75,0).RX(PI/2);m.lathe([[0,.012],[.05,.012],[.06,0]].reverse(),16);m.pop();
  // раковина голубой эмали, полки
  const X=5.10;m.set(M.GLOSS,0x7f97ab);loft(m,[sup(.66,.10,.07,.7,24,X,.22),sup(.72,.19,.14,.6,24,X,.22),sup(.84,.265,.195,.4,24,X,.215),sup(.855,.275,.205,.4,24,X,.215),sup(.86,.262,.192,.4,24,X,.215)]);m.set(M.GLOSS,0xd6dde0);loft(m,[sup(.86,.262,.192,.4,24,X,.215),sup(.78,.20,.14,.6,24,X,.22),sup(.73,.11,.08,.7,24,X,.22)]);{const s=m.n;m.v(X,.73,.22,0,1,0,0,0);const r=sup(.731,.115,.085,.7,24,X,.22);for(const p of r)m.v(...p,0,1,0,p[0],p[2]);for(let i=0;i<r.length;i++)m.tri(s,s+1+(i+1)%r.length,s+1+i)}m.set(M.CHROME,0xb9bdbe);m.tube([[X,1.02,0],[X,1.02,.06],[X,1.0,.14],[X,.94,.16]],.011,7);m.set(M.SMOOTH,0x9da09c);m.tube([[X,.67,.22],[X,.42,.22],[X+.06,.34,.18],[X+.12,.38,.08],[X+.2,.2,.05],[X+.2,0,.05]],.022,7);
  for(const[a,b,y]of[[-.22,.12,1.42],[.02,.30,1.56]]){m.set(M.SMOOTH,0xb9c0b4);m.box(X+a,y,0,X+b,y+.018,.13,'xXyYZ',1)}for(const[a,y,h,c]of[[-.17,1.438,.17,0xb9382c],[-.10,1.438,.14,0x3a4f7a],[-.03,1.438,.12,0x4f8a5a],[.05,1.578,.09,0x8a4a2a],[.14,1.578,.13,0xd8cfb8],[.23,1.578,.08,0x2e3338]]){m.set(M.SMOOTH,c);m.cyl(X+a,y,.065,.026,h,10,.022)}
  // стояки
  m.set(M.SMOOTH,0xcac7bd);for(const[x,r]of[[5.62,.05],[5.74,.022]])m.tube([[x,0,.07],[x,3.55,.07]],r,8)});
 // балка поперёк кухни
 P('kuh',m=>{m.set(M.WOOD,0x8d7b64);m.box(-28.3,FL+3.36,16.05,-21.8,FL+3.56,16.25,'yzZ',.4)});
 // догадка: лавка, где надевают войлочные тапки, крючки и корзина; как кухня выглядит сейчас, снимков нет
 onP('kuh',[-25.75,15.18],m=>{m.set(M.WOOD,0x7a5230);ub(m,-.75,.42,.04,.75,.46,.38,.008,.4);for(const x of[-.66,.62])m.box(x,0,.07,x+.04,.42,.35,'xXzZ',.6);m.box(-.64,.16,.19,.64,.19,.23,'yYzZ',.6);const tap=(x,z,a,c,y=0)=>{for(const s of[-1,1]){m.push().T(x+s*.055,y,z).RY(a+s*.06);m.set(M.LEATHER,c);m.push().T(0,.028,.02);m.S(.46,.36,1.35);m.sphere(0,0,0,.092,10);m.pop();m.set(M.LEATHER,sh(c,-.3));m.push().T(0,.050,-.045);m.S(.34,.1,.62);m.sphere(0,0,0,.09,8);m.pop();m.pop()}};for(let i=0;i<5;i++)tap(-.56+i*.28,.18+.03*(i%2),.1*(i-2),[0x3d3f42,0x54504a,0x3a3432,0x4b4d50,0x5a5148][i]);
  m.set(M.WOOD,0x6b4526);m.box(-.7,1.62,0,.7,1.72,.025,'xXyYZ',.5);m.set(M.METAL,0x1c1c1e);for(let i=0;i<7;i++)m.tube([[-.6+i*.2,1.69,.025],[-.6+i*.2,1.66,.07],[-.6+i*.2,1.63,.075],[-.6+i*.2,1.66,.105]],.006,5);m.set(M.LEATHER,0x3b4454);m.push().T(.2,1.18,.09);m.S(1,1,.35);m.lathe([[.0,-.48],[.20,-.48],[.19,-.1],[.17,.2],[.13,.38],[.03,.46]],12);m.pop();m.set(M.LEATHER,0x8a2f2a);m.tube([[-.2,1.65,.09],[-.23,1.3,.08],[-.2,.95,.07]],.035,7)});
 P('kuh',m=>{m.push().T(-24.70,FL,15.50);m.set(M.WOOD,0xa98455);for(let k=0;k<6;k++)m.lathe([[.165+.006*k,.04*k+.0],[.175+.006*k,.04*k+.02],[.168+.006*k,.04*k+.04]],18);m.lathe([[.190,.24],[.160,.02],[0,.02]],18);m.set(M.LEATHER,0x4b4d50);for(let i=0;i<9;i++){const a=i*2.4;m.push().T(cos(a)*.09,.20+.012*i,sin(a)*.09).RY(a);m.S(.5,.42,1.3);m.set(M.LEATHER,[0x3d3f42,0x54504a,0x4b4d50][i%3]);m.sphere(0,0,0,.085,8);m.pop()}m.pop()});
 P('kuh',m=>{m.set(M.SMOOTH,0x1a1a1c);truba(m,[[-24.6,FL+3.55,16.75],[-24.6,FL+2.75,16.75]],.005,0x1a1a1c);m.cyl(-24.6,FL+2.68,16.75,.02,.08,10);m.set(M.EMIT,0xffe0b0,.95);m.sphere(-24.6,FL+2.64,16.75,.036,10,.05);m.light(-24.6,FL+2.60,16.75,0xffdcae,5.5,.05)});
 // ─── дом 37 снаружи ───
 const OW=(m,a,b)=>{const L=hypot(a[0]-b[0],a[1]-b[1]);m.push().T(b[0],0,b[1]).RY(atan2(-(a[1]-b[1]),a[0]-b[0]));return L};
 const wl=(m,c,f=0,d=1)=>m.set(M.WALL,c,(f+16*d+.5)/255),tr=(m,c,f=0,d=1)=>m.set(M.WALL,c,(f+16*d+64.5)/255);
 const prof=(m,x0,x1,p,o={})=>{const L=x1-x0;if(L<.01)return;const y=o.y??0,z=o.z??0,n=max(1,ceil(L/(o.t??2.6)-.01)),k0=p.length-1;let v=0;for(let k=0;k<k0;k++){const a=p[k],b=p[k+1],dy=b[0]-a[0],dz=b[1]-a[1],l=hypot(dy,dz);if(l<1e-4)continue;const s=m.n;for(let i=0;i<=n;i++){const x=x0+L*i/n;m.v(x,y+a[0],z+a[1],0,-dz/l,dy/l,x,v);m.v(x,y+b[0],z+b[1],0,-dz/l,dy/l,x,v+l)}for(let i=0;i<n;i++){const q=s+i*2;m.tri(q,q+2,q+3);m.tri(q,q+3,q+1)}v+=l}
  const cy=(p[0][0]+p[k0][0])/2,cz=min(p[0][1],p[k0][1]);if(o.cap!==0)for(const e of[0,1]){const x=e?x1:x0,s=m.n,nx=e?1:-1;m.v(x,y+cy,z+cz,nx,0,0,0,cy);for(const q of p)m.v(x,y+q[0],z+q[1],nx,0,0,q[1],q[0]);for(let k=0;k<k0;k++)e?m.tri(s,s+k+2,s+k+1):m.tri(s,s+k+1,s+k+2)}};
 // u: центры окон → целые с половиной, по ним шейдер ведёт потёки
 const uOf=C=>x=>{if(!C.length)return 0;let i=0;while(i<C.length&&C[i]<x)i++;if(i===0)return .5-(C[0]-x)/2;if(i===C.length)return C.length-.5+(x-C[i-1])/2;return i-.5+(x-C[i-1])/(C[i]-C[i-1])};
 const FY=[0,3.7,7.87,12.04,16.21,20.4],vOf=y=>{for(let k=0;k<5;k++)if(y<FY[k+1])return k+(y-FY[k])/(FY[k+1]-FY[k])*.999;return 5+(y-FY[5])/4};
 const ws=(m,x0,x1,y0,y1,ops,z,U,tx=1.6,ty=1.6)=>{const xs=new Set([x0,x1]),ys=new Set([y0,y1]);ops=ops.filter(o=>o.x1>x0&&o.x0<x1&&o.y1>y0&&o.y0<y1);for(const o of ops){for(const x of[o.x0,o.x1])if(x>x0&&x<x1)xs.add(x);for(const y of[o.y0,o.y1])if(y>y0&&y<y1)ys.add(y)}const X=[...xs].sort((a,b)=>a-b),Y=[...ys].sort((a,b)=>a-b);
  for(let j=0;j<Y.length-1;j++){let s=-1;const cy=(Y[j]+Y[j+1])/2;for(let i=0;i<X.length;i++){const cx=(X[i]+X[i+1])/2,ok=i<X.length-1&&!ops.some(o=>cx>o.x0&&cx<o.x1&&cy>o.y0&&cy<o.y1);if(ok&&s<0)s=i;if(!ok&&s>=0){const A=X[s],B=X[i],C=Y[j],E=Y[j+1],nx=max(1,ceil((B-A)/tx-.01)),ny=max(1,ceil((E-C)/ty-.01)),g=m.n;for(let q=0;q<=ny;q++)for(let p=0;p<=nx;p++){const x=lerp(A,B,p/nx)+(p?p===nx?.0015:0:-.0015),y=lerp(C,E,q/ny)+(q?q===ny?.0015:0:-.0015);m.v(x,y,z,0,0,1,U(x),vOf(y))}for(let q=0;q<ny;q++)for(let p=0;p<nx;p++){const k=g+q*(nx+1)+p;m.tri(k,k+1,k+nx+2);m.tri(k,k+nx+2,k+nx+1)}s=-1}}}};
 const rv=(m,o,z,d)=>{const w=o.x1-o.x0,h=o.y1-o.y0;m.quad([o.x0,o.y0,z],[0,0,-d],[0,h,0],2);m.quad([o.x1,o.y0,z-d],[0,0,d],[0,h,0],2);m.quad([o.x0,o.y1,z],[0,0,-d],[w,0,0],2);m.quad([o.x0,o.y0,z-d],[0,0,d],[w,0,0],2)};
 const RR=rnd(37),pane=(m,o,z,f,c)=>{const w=o.x1-o.x0,h=o.y1-o.y0,k=1+floor(RR()*62),k2=1+floor(RR()*62),r=RR(),cu=r<.2?0:r<.5?1:r<.72?2:r<.84?3:r<.92?4:6,l=RR()<.3?1:RR()<.2?2:0,ex=RR()<.75?0:1+floor(RR()*4),s=m.n;m.set(M.WIN2,[(round((w-.4)/.012)+.5)/255,(round((h-.4)/.014)+.5)/255,((f|c<<3)+.5)/255],((l|cu<<2|ex<<5)+.5)/255);for(const[x,y]of[[-w/2,0],[w/2,0],[w/2,h],[-w/2,h]])m.v((o.x0+o.x1)/2+x,o.y0+y,z,0,0,1,x+16*k,y+16*k2);m.tri(s,s+1,s+2);m.tri(s,s+2,s+3)};
 const otliv=(m,o,z)=>{m.set(M.METAL,0x3d3a38);prof(m,o.x0-.07,o.x1+.07,[[-.05,z+.08],[-.02,z+.085],[-.005,z+.08],[.015,z-.2]],{y:o.y0,t:9})};
 const HO=[[1.04,2.8],[4.65,6.9],[8.7,10.95],[12.95,15.05],[16.85,18.7]];
 // улица: x на запад от угла (23,13; 0), наружу — север
 const CW={shu:0x8f8260,gl:0xb3a888,base:0xa8986f,rust:0x8f7f56,lep:0xb9ae8e,cok:0x5a514b};
 O('дом 37 улица',m=>{OW(m,[-23.1,0],[23.13,0]);const X=x=>23.13-x,G=-.16,AX=[22.6,20.5,18.36,16.2,9.42,7.24,4.87,2.68,.05,-2.14,-8.95,-10.94,-13.2,-15.3,-17.58,-19.22,-21.58],C=AX.map(X),U=uOf(C),real=new Set([-10.94,-13.2,-15.3,-17.58,-19.22,-21.58]),ris=x=>x>-20.9&&x<-16.1;
  const zones=[[15.6,23.13,G],[10.4,15.6,0],[-2.9,10.4,G],[-8.1,-2.9,0],[-16.1,-8.1,G],[-20.9,-16.1,0],[-23.1,-20.9,G]];
  const up=[];AX.forEach((a,k)=>{for(let f=1;f<5;f++)up.push({x0:X(a)-.5,x1:X(a)+.5,y0:HO[f][0],y1:HO[f][1],f,a,z:ris(a)?0:G,re:f===3&&real.has(a)})});
  // первый этаж: окна, двери, витрины по панораме
  const lo=[[22.95,20.1,.75,2.85,'v'],[18.8,16.7,.75,2.85,'v'],[16.55,15.7,.15,2.85,'d',0x6a3320],[13.78,12.08,.15,2.5,'d',0x2a1c17],[9.86,8.94,1.04,2.8,'v'],[7.6,6.7,1.04,2.8,'v'],[5.3,4.36,1.04,2.8,'v'],[3.0,2.16,1.04,2.8,'v'],[.34,-.36,.35,2.75,'d',0xa59a83],[-1.77,-2.6,1.04,2.8,'v'],[-9.41,-11.09,.2,2.52,'d',0x33241f],[-12.8,-13.8,1.04,2.79,'r'],[-14.6,-15.8,.2,2.79,'s'],[-17.1,-18.0,1.04,2.79,'r'],[-18.7,-19.75,1.04,2.79,'r'],[-21.2,-22.2,.18,2.71,'d',0x1d1410]].map(([a,b,y0,y1,k,c])=>({x0:X(a),x1:X(b),y0,y1,k,c,z:zones.find(q=>(a+b)/2>q[0]&&(a+b)/2<q[1])[2]}));
  const ga={x0:X(-4.14),x1:X(-6.89),y0:-1,y1:2.96};
  for(const[a,b,z]of zones){const x0=X(b),x1=X(a),gl=z===0,top=gl?21.6:19.5;
   m.set(M.STONE,CW.cok);ws(m,x0,x1,-.3,.5,[...lo,ga],z+.06,U,2);{let P0=[[x0,x1]];for(const o of[...lo,ga])if(o.y0<.5)P0=P0.flatMap(([p,q])=>o.x1<=p||o.x0>=q?[[p,q]]:[[p,o.x0],[o.x1,q]].filter(([e,f])=>f-e>.02));for(const[p,q]of P0)prof(m,p,q,[[0,.06],[.03,0]],{y:.5,z,cap:0})}
   wl(m,CW.base,0);ws(m,x0,x1,.5,3.62,[...lo,ga],z,U);
   if(b===-2.9){/* рама арки */wl(m,CW.rust,2);ws(m,x0,x1,.5,3.62,[ga,{x0:X(-3.5),x1:X(-7.5),y0:0,y1:3.4}],z+.02,U)}
   wl(m,CW.rust,b===-2.9||b===15.6?0:2);ws(m,x0,x1,3.9,7.55,up,z,U);wl(m,CW.shu,5);ws(m,x0,x1,7.55,top,up,z,U);
   tr(m,CW.gl,0,2);prof(m,x0,x1,[[0,0],[.02,.07],[.10,.09],[.16,.15],[.24,.16],[.28,.02],[.28,0]],{y:3.62,z,t:3});
   if(!gl&&top<20){/* лента между 4-м и 5-м этажом */tr(m,CW.gl);for(const e of[0,.17,.34])prof(m,x0,x1,[[0,0],[.02,.035],[.11,.035],[.13,0]],{y:15.62+e,z,t:3,cap:0})}}
  // боковины уступов между плоскостями
  wl(m,CW.shu,5);for(const[a,s]of[[15.6,1],[10.4,-1],[-2.9,1],[-8.1,-1],[-16.1,1],[-20.9,-1]]){const x=X(a);s>0?m.quad([x,0,G],[0,0,.16],[0,19.5,0],2):m.quad([x,0,0],[0,0,-.16],[0,19.5,0],2)}
  // лопатки
  for(const[a,b]of[[-16.1,-16.9],[-19.95,-20.84],[-2.95,-3.75],[-7.4,-8.08],[10.45,11.1],[14.85,15.55]]){const x0=min(X(a),X(b)),x1=max(X(a),X(b));wl(m,CW.gl,4);m.push().T(0,0,.05);ws(m,x0,x1,3.9,19,[],0,U);m.pop();tr(m,CW.gl);m.box(x0,3.9,0,x1,19,.05,'xX',4);tr(m,CW.lep,8);m.push().T((x0+x1)/2,5.9,.052);const s=m.n;for(const[p,q]of[[-.36,0],[.36,0],[.36,1.5],[-.36,1.5]])m.v(p,q,.03,0,0,1,p*.7+.55,q*.4+.05);m.tri(s,s+1,s+2);m.tri(s,s+2,s+3);m.pop()}
  // окна верхних этажей
  for(const o of up){const z=o.z,cx=(o.x0+o.x1)/2,d=o.re?(z===0?.30:.14):.22;tr(m,sh(CW.gl,-.05));rv(m,o,z,d);if(!o.re)pane(m,o,z-d,o.a<-8&&o.f>1?1:0,o.a>-9?0:2);otliv(m,o,z);
   tr(m,CW.lep);if(o.f===1){prof(m,cx-.17,cx+.17,[[0,0],[0,.07],[.46,.11],[.5,0]],{y:o.y1-.02,z,t:9});for(const s of[-1,1])prof(m,cx+s*.42-.16,cx+s*.42+.16,[[0,0],[0,.05],[.32,.05],[.34,0]],{y:o.y1,z,t:9})}
   else{if(o.f!==4)for(const s of o.f===2?[-1,1]:[-1,0,1])m.box(cx+s*.34-.11,o.y1+.16,z,cx+s*.34+.11,o.y1+.36,z+.05,'xXyYZ',9);else for(const s of[-1,0,1])m.box(cx+s*.3-.1,o.y1+.62,z,cx+s*.3+.1,o.y1+.82,z+.04,'xXyYZ',9);
    if(o.f===2||o.f===4){prof(m,o.x0-.16,o.x1+.16,[[0,.0],[0,.12],[.05,.16],[.1,.16],[.12,0]],{y:o.y0-.18,z,t:9});for(const s of[-1,1])prof(m,cx+s*.42-.07,cx+s*.42+.07,[[0,0],[.05,.05],[.3,.12],[.34,.12],[.34,0]],{y:o.y0-.52,z,t:9});tr(m,CW.gl,0);m.quad([o.x0+.16,o.y0-.6,z+.02],[.68,0,0],[0,.42,0],9)}
    if(o.f===3){/* рамка под окном */tr(m,CW.gl);m.quad([cx-.38,o.y0-.92,z+.02],[.76,0,0],[0,.62,0],9);tr(m,CW.lep);for(const s of[-1,1]){m.push().T(cx+s*.52,o.y0-1,z+.04);m.lathe([[0,0],[.06,.05],[.075,.2],[.06,.35],[.08,.5],[.055,.66],[.07,.74],[0,.8]],7);m.pop()}prof(m,cx-.46,cx+.46,[[0,0],[0,.06],[.07,.06],[.09,0]],{y:o.y0-.3,z,t:9})}
    if(o.f===4){/* гирлянда над окном */for(const s of[-1,1]){prof(m,cx+s*.61-.08,cx+s*.61+.08,[[0,0],[.06,.07],[.7,.09],[.78,0]],{y:o.y1-.55,z,t:9})}const g=[];for(let i=0;i<=8;i++){const a=PI*i/8;g.push([cx+cos(a)*.62,o.y1+.18+sin(a)*.26,z+.05])}m.tube(g,.075,6)}}}
  // пояс с лепниной между окнами четвёртого этажа
  for(const[a,b,z]of zones){if(z===0)continue;const L=[X(b),...up.filter(o=>o.f===3&&o.z===z&&o.x0>X(b)&&o.x1<X(a)).flatMap(o=>[o.x0-.12,o.x1+.12]),X(a)].sort((p,q)=>p-q);for(let i=0;i<L.length;i+=2){const p=L[i],q=L[i+1];if(q-p<.2)continue;tr(m,CW.lep,8);const s=m.n;for(const[e,f]of[[p,0],[q,0],[q,1],[p,1]])m.v(e,14.42+f*.36,z+.03,0,0,1,e,f*.62);m.tri(s,s+1,s+2);m.tri(s,s+2,s+3);tr(m,CW.gl);prof(m,p,q,[[0,0],[.02,.08],[.08,.14],[.1,.02]],{y:14.78,z,t:4})}}
  // низ: двери, решётки, витрины
  for(const o of lo){const z=o.z,w=o.x1-o.x0,h=o.y1-o.y0,cx=(o.x0+o.x1)/2;tr(m,CW.base);rv(m,o,z,.24);if(o.k==='v'){pane(m,o,z-.22,3,2);otliv(m,o,z)}else if(o.k==='r'){pane(m,o,z-.22,0,0);otliv(m,o,z);m.set(M.GRATE,0x17191a,4.5/255);m.quad([o.x0,o.y0,z-.03],[w,0,0],[0,h,0],9,[0,0])}
   else if(o.k==='s'){m.set(M.TIN,0x2c1f19);m.quad([o.x0,o.y0,z-.1],[w,0,0],[0,h,0],2);for(let y=o.y0+.1;y<o.y1;y+=.12)m.box(o.x0,y,z-.1,o.x1,y+.02,z-.085,'yYZ',9)}
   else{m.set(M.WOOD,o.c);m.quad([o.x0,o.y0,z-.2],[w,0,0],[0,h,0],1);const n=w>1.2?2:1;for(let i=0;i<n;i++)for(const[a,b]of[[.1,.36],[.42,.9]]){m.set(M.WOOD,sh(o.c,.08));m.box(o.x0+i*w/n+.1,o.y0+h*a,z-.2,o.x0+(i+1)*w/n-.1,o.y0+h*b,z-.17,'xXyYZ',9)}m.set(M.COPPER,0xb08a4a);m.sphere(cx+(n>1?.09:w*.36),o.y0+1,z-.15,.03,8);m.set(M.STONE,0x7d756c);m.box(o.x0-.1,0,z,o.x1+.1,o.y0,z+.34,'xXYZ',2)}}
  // козырёк парадной
  {const x=X(-10.25);m.set(M.METAL,0x17191a);for(let k=0;k<=6;k++){const g=[];for(let i=0;i<=12;i++){const a=PI*(.12+.76*i/12);g.push([x+cos(a)*1.35,2.35+sin(a)*1.02-.35*k/6*.4,G+.05+1.05*k/6])}m.tube(g,k===6?.024:.012,5)}m.set(M.METAL,0x2a2f2e);for(let i=0;i<12;i++){const f=a=>[x+cos(a)*1.35,2.35+sin(a)*1.02],p=f(PI*(.12+.76*i/12)),q=f(PI*(.12+.76*(i+1)/12));m.quad([p[0],p[1],G+.05],[q[0]-p[0],q[1]-p[1],0],[0,-.14,1.05],9);m.quad([q[0],q[1]-.004,G+.05],[p[0]-q[0],p[1]-q[1],0],[0,-.14,1.05],9)}}
  // балконы второго этажа
  for(const[a,b]of[[-3.4,-8.25],[-16.75,-20.1],[15.1,10.7]]){const x0=X(a),x1=X(b);tr(m,CW.gl,0,2);prof(m,x0,x1,[[-.42,0],[-.40,.35],[-.22,.85,1],[-.12,.98],[0,1],[0,0]],{y:4.0,t:3});m.set(M.GRATE,0x15171a,(a<-10?2.5:.5)/255);const g=(p,u)=>m.quad(p,u,[0,1.05,0],9,[0,0]);g([x0+.05,4.02,.94],[x1-x0-.1,0,0]);g([x1-.05,4.02,.938],[-(x1-x0-.1),0,0]);for(const x of[x0+.05,x1-.05]){g([x,4.02,0],[0,0,.94]);g([x,4.02,.94],[0,0,-.94])}m.set(M.METAL,0x15171a);m.tube([[x0+.05,5.07,0],[x0+.05,5.07,.94],[x1-.05,5.07,.94],[x1-.05,5.07,0]],.02,5)}
  // двери на балкон над аркой, розовые ящики
  for(const a of[-4.75,-6.7,-17.6,13.9,12.0]){if(a===-17.6)continue;const o={x0:X(a)-.45,x1:X(a)+.45,y0:4.05,y1:6.9};m.push().T(0,0,.012);tr(m,CW.gl);m.box(o.x0-.12,o.y0,0,o.x1+.12,o.y1+.12,.05,'xXYZ',9);m.push().T(0,0,.055);pane(m,o,0,1,2);m.pop();m.pop()}
  // эркеры: полукруг на чаше, третий и четвёртый этаж
  for(const a of[-5.62,12.9]){const cx=X(a),r=1.76,d=1.28,n=14,p=t=>[cx-cos(t)*r,sin(t)*d],A=i=>PI*i/n,seg=(y0,y1,f)=>{for(let i=0;i<n;i++){const q=p(A(i)),w=p(A(i+1)),s=m.n;f?.(i);for(const[e,h]of[[q,y0],[w,y0],[w,y1],[q,y1]]){const L=hypot((e[0]-cx)/r/r,e[1]/d/d)||1;m.v(e[0],h,e[1],(e[0]-cx)/r/r/L,0,e[1]/d/d/L,e[0]+i*.1,h)}m.tri(s,s+1,s+2);m.tri(s,s+2,s+3)}};
   for(const[y0,y1,c,f]of[[7.7,8.4,CW.gl,0],[8.4,12.0,CW.shu,5],[12.0,12.75,CW.gl,0],[12.75,16.3,CW.shu,5],[16.3,17.0,CW.gl,0]]){tr(m,c,f);seg(y0,y1)}
   // чаша снизу и купол сверху
   tr(m,CW.gl);for(const[y,h,s0,s1]of[[6.6,1.1,.35,1],[17.0,.9,1.06,.4]]){const k=5;for(let j=0;j<k;j++){const e=y>10?j/k:sin(j/k*PI/2),g=y>10?(j+1)/k:sin((j+1)/k*PI/2),ya=y+h*(y>10?sin(j/k*PI/2):j/k),yb=y+h*(y>10?sin((j+1)/k*PI/2):(j+1)/k),ra=lerp(s0,s1,e),rb=lerp(s0,s1,g);if(y>10)m.set(M.TIN,0x4a3e38);for(let i=0;i<n;i++){const q=p(A(i)),w=p(A(i+1)),s=m.n,ny=y>10?.8:-.7;for(const[c,rr,h2]of[[q,ra,ya],[w,ra,ya],[w,rb,yb],[q,rb,yb]])m.v(cx+(c[0]-cx)*rr,h2,c[1]*rr,(c[0]-cx)/r*.7,ny,c[1]/d*.7,c[0],h2);m.tri(s,s+1,s+2);m.tri(s,s+2,s+3)}}}
   for(const y of[8.36,11.96,12.72,16.26,16.98]){m.push().T(0,0,0);tr(m,CW.lep);const g=[];for(let i=0;i<=n;i++){const q=p(A(i));g.push([cx+(q[0]-cx)*1.03,y,q[1]*1.03])}m.tube(g,.055,6);m.pop()}
   for(const f of[2,3])for(const t of[.22,.5,.78]){const c=p(PI*t),nx=(c[0]-cx)/r/r,nz=c[1]/d/d,o={x0:-.42,x1:.42,y0:HO[f][0],y1:HO[f][1]};m.push().T(c[0],0,c[1]).RY(atan2(nx,nz)).T(0,0,.035);tr(m,CW.gl);m.box(-.52,o.y0-.08,-.3,.52,o.y1+.1,.02,'xXyYZ',9);m.T(0,0,.025);pane(m,o,0,1,2);m.set(M.METAL,0x3d3a38);m.box(-.5,o.y0-.05,0,.5,o.y0,.1,'xXyYZ',9);m.pop()}}
  // карнизы и щипцы
  m.set(M.PLASTER,CW.gl);for(const[a,b,z]of zones){const x0=X(b),x1=X(a);if(z){tr(m,CW.gl);prof(m,x0,x1,[[0,0],[.12,.10],[.2,.12],[.55,.75],[.72,1.0],[.86,1.02]],{y:19.3,z:G,t:3});m.set(M.TIN,0x3a3431);prof(m,x0,x1,[[0,1.0],[.05,1.06],[.12,1.02],[.2,-.4]],{y:20.12,z:G,t:3})}else{const n=10,c=(x0+x1)/2,w=(x1-x0)/2,H=x=>21.0+1.1*sqrt(max(0,1-((x-c)/w)**2));tr(m,CW.gl);for(let i=0;i<n;i++){const p=lerp(x0,x1,i/n),q=lerp(x0,x1,(i+1)/n),s=m.n;for(const[x,y]of[[p,19],[q,19],[q,H(q)],[p,H(p)]])m.v(x,y,.05,0,0,1,x,y);m.tri(s,s+1,s+2);m.tri(s,s+2,s+3);m.set(M.TIN,0x3a3431);m.quad([p,H(p),.14],[q-p,H(q)-H(p),0],[0,0,-.6],9);m.quad([p,H(p)-.08,.14],[q-p,H(q)-H(p),0],[0,.08,0],9);tr(m,CW.gl)}
    m.set(M.GLOSS,0x1d1a18);m.push().T(c,20.25,.055);const g=[];for(let i=0;i<14;i++)g.push([cos(i/7*PI)*.55,sin(i/7*PI)*.28]);m.fan(g,.004);m.pop()}}
  // трубы
  for(const[x,z]of[[-15.96,G],[-22.6,G],[-2.72,G],[-8.25,G],[10.2,G],[15.75,G]]){const q=X(x),c=0xb7b3a6,p=[[q,19.9,z+.9],[q,19.4,z+.2],[q,18.9,z+.14]];for(let y=16.5;y>1;y-=2.4)p.push([q,y,z+.14]);p.push([q,.7,z+.14],[q,.42,z+.18],[q,.3,z+.34]);tr(m,c,0,2);m.tube(p,.07,7);for(let y=2;y<18;y+=2.4)m.tube([[q,y,z+.14],[q,y+.06,z+.14]],.082,7)}
  m.pop()});
 // ── арка ──
 O('арка',m=>{const x0=-6.89,x1=-4.14,cx=(x0+x1)/2,w=(x1-x0)/2,sp=2.1,rs=.86,Z0=0,Z1=16.33,n=12,pts=[];for(let i=0;i<=n;i++){const a=PI*i/n;pts.push([cx-cos(a)*w,sp+sin(a)*rs,cos(a)/w,-sin(a)/rs])}
  const Z0_=Z0-.03,yel=0xc9a65c,low=0xa58c5a,pt=old(21,yel,0xb8934c,0xd9bd7e,0x8a6d3c);
  for(const s of[0,1]){m.push();if(s)m.T(x1,0,Z0).RY(-PI/2);else m.T(x0,0,Z1).RY(PI/2);skin(m,0,Z1-Z0,0,sp,[],.35,(x,y)=>mx(pt(x,y),low,ss(.9,.5,y+.3*vn(x*1.3,3))*.8));m.pop()}
  m.set(M.PLASTER,yel);const nz=36;for(let i=0;i<n;i++){const p=pts[i],q=pts[i+1],s=m.n;for(let k=0;k<=nz;k++){const z=lerp(Z0_,Z1+.03,k/nz);for(const e of[p,q]){const l=hypot(e[2],e[3]);m.set(M.PLASTER,pt(z,3+e[0]));m.v(e[0],e[1],z,e[2]/l,e[3]/l,0,z,e[0])}}for(let k=0;k<nz;k++){const v=s+k*2;m.tri(v,v+1,v+3);m.tri(v,v+3,v+2)}}
  // щёки арки: улица и двор
  for(const[z,f]of[[0,1],[16.33,-1]]){for(let i=0;i<n;i++){const p=pts[i],q=pts[i+1],s=m.n;tr(m,f>0?CW.rust:0xe0cb98);const V=[[p[0],p[1]],[p[0],2.97],[q[0],2.97],[q[0],q[1]]];for(const e of V)m.v(e[0],e[1],z-f*.004,0,0,-f,e[0],e[1]);f>0?(m.tri(s,s+1,s+2),m.tri(s,s+2,s+3)):(m.tri(s,s+2,s+1),m.tri(s,s+3,s+2))}
   // клинчатые камни рамы: одиннадцать, равные по дуге; швы идут по нормали к ней, зазор везде 14 мм.
   // За швами тёмная полоса, как глубокий раствор. Вершин 240, как было, и готовый свет подходит
   if(f>0){tr(m,CW.lep);const E=[[0,0]];for(let i=1;i<=400;i++){const a=PI*i/400,b=PI*(i-1)/400;E.push([E[i-1][0]+hypot((cos(a)-cos(b))*w,(sin(a)-sin(b))*rs),a])}
    const shov=(k,e)=>{const l=E[400][0]*k/11,q=E.find(q=>q[0]>=l-1e-9)[1],h=hypot(cos(q)/w,sin(q)/rs),X=-cos(q)/w/h,Y=sin(q)/rs/h;return r=>[cx-cos(q)*w+X*r+Y*e,sp+sin(q)*rs+Y*r-X*e]},z1=-.03;
    const r0=0,r1=.44,z0=-.09;for(let i=0;i<11;i++){const L=shov(i,.007),R=shov(i+1,-.007),a=L(r0),b=R(r0),c=R(r1),d=L(r1);
     for(const[p,q,g,h]of[[[...b,z0],[...a,z0],[...c,z0],[...d,z0]],[[...b,z1],[...b,z0],[...c,z1],[...c,z0]],[[...a,z0],[...a,z1],[...d,z0],[...d,z1]],[[...d,z1],[...c,z1],[...d,z0],[...c,z0]],[[...a,z0],[...b,z0],[...a,z1],[...b,z1]]]){/* бока шва темнее лица */tr(m,p[2]===z1&&q[2]===z0||p[2]===z0&&q[2]===z1?0x5d543f:CW.lep);const u=q.map((e,j)=>e-p[j]),v=g.map((e,j)=>e-p[j]),s=m.n,lu=hypot(...u),lv=hypot(...v);for(const[e,x,y]of[[p,0,0],[q,lu,0],[g,0,lv],[h,lu,lv]])m.v(...e,u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0],x+i*.37,y);m.tri(s,s+1,s+3);m.tri(s,s+3,s+2)}}
    tr(m,0x2e271d);const s=m.n;for(let k=0;k<10;k++)for(const r of[.03,.40]){const p=shov(k*11/9,k?k<9?0:-.02:.02)(r);m.v(p[0],p[1],-.045,0,0,-1,k*.4,r)}for(let k=0;k<9;k++){const a=s+k*2;m.tri(a,a+1,a+3);m.tri(a,a+3,a+2)}}}
  // створки: чёрная решётка, распахнуты внутрь
  for(const s of[-1,1]){m.push().T(s<0?x0+.06:x1-.06,0,.45).RY(s<0?-PI/2+.06:-PI/2-.06);m.set(M.METAL,0x131415);const W=1.33,H=2.05;for(const[a,b,c,d]of[[0,.08,W,.14],[0,1.0,W,1.06],[0,H-.06,W,H],[0,.08,.05,H],[W-.05,.08,W,H]])m.box(a,b,-.02,c,d,.02,'xXyYzZ',9);for(let x=.13;x<W-.05;x+=.12)m.tube([[x,.1,0],[x,H+.12*sin(x/W*PI),0]],.009,5);m.pop()}
  // лампа под сводом
  m.set(M.METAL,0x1b1c1e);for(const[z,i]of[[2.4,4.2],[8.6,5.5],[14.2,4]]){m.set(M.METAL,0x1b1c1e);m.cyl(cx,2.84,z,.05,.12,8);m.set(M.EMIT,0xffd9a0,.75);m.sphere(cx,2.76,z,.09,10);m.light(cx,2.62,z,0xffc07a,i,.12)}});
 // ── двор: стены крыла и корпуса ──
 const YC={w:0xe6d3a2,lo:0xd8c492,cok:0x9da5a9,ot:0xece6d6};
 const dvor=(name,a,b,ax,o={})=>O(name,m=>{const L=OW(m,a,b),C=ax.map(e=>e.x),U=uOf(C),ops=[...(o.ops??[])];for(const e of ax)for(const[f,y]of(e.h??HO).entries()){if(e.no?.includes(f))continue;const w=(e.w??1)/2;ops.push({x0:e.x-w,x1:e.x+w,y0:y[0],y1:y[1],f,re:e.re===f,p:1})}
  const H=o.H??19.9;m.set(M.STONE,YC.cok);ws(m,0,L,-.3,.55,ops,.05,U,2);wl(m,YC.lo,0,2);ws(m,0,L,.55,3.6,ops,0,U);wl(m,YC.w,0,2);ws(m,0,L,3.6,H,ops,0,U);tr(m,YC.ot);prof(m,0,L,[[0,0],[.02,.06],[.1,.07],[.12,0]],{y:3.6,t:3});prof(m,0,L,[[0,0],[.1,.12],[.2,.14],[.36,.4],[.44,.42]],{y:H-.4,t:3});
  for(const e of ops){if(!e.p){continue}tr(m,YC.ot);rv(m,e,0,e.re?.33:.22);if(!e.re)pane(m,e,-.22,RR()<.6?0:1,RR()<.6?0:2);otliv(m,e,0)}for(const x of o.pipes??[]){tr(m,0xd6d3c8,0,2);const p=[[x,H-.1,.4],[x,H-.6,.13]];for(let y=H-2.6;y>1;y-=2.4)p.push([x,y,.13]);p.push([x,.6,.13],[x,.35,.3]);m.tube(p,.065,7)}o.f?.(m,L);m.pop()});
 // южная стена корпуса: x на восток от угла крыла
 dvor('двор юг',[8.78,16.33],[-21.06,16.33],[[-20.35,3],[-18.21,3],[-16.16,3],[-14.07,3],[-12.02,3],[-9.7],[-7.75],[-3.1],[-1.0],[1.1],[3.2],[5.3],[7.4]].map(([x,re])=>({x:x+21.06,re,w:re?.96:1})),{ops:[{x0:-6.89+21.06,x1:-4.14+21.06,y0:-1,y1:2.96}],pipes:[12.0,24.6]});
 // восточная стена крыла: x на север от угла; дверь чёрной лестницы под её окном (место двери — догадка)
 const LY=[2.45,5.845,10.015];
 dvor('крыло восток',[-21.06,16.33],[-21.06,22.87],[{x:22.87-17.065,re:3,w:.82},{x:22.87-18.315,re:3,w:.78}],{ops:[{x0:22.87-21.30,x1:22.87-20.22,y0:.12,y1:2.25},...LY.map(y=>({x0:22.87-21.42,x1:22.87-20.10,y0:y+.62,y1:y+2.75}))],pipes:[6.2],f:(m)=>{tr(m,YC.ot);rv(m,{x0:1.57,x1:2.65,y0:.12,y1:2.25},0,.5);for(const y of LY){rv(m,{x0:1.45,x1:2.77,y0:y+.62,y1:y+2.75},0,.36);m.set(M.METAL,0x8f9598);prof(m,1.4,2.82,[[-.05,.08],[0,.08],[.015,-.3]],{y:y+.62,t:9})}
  m.set(M.STONE,0x8d8780);m.box(1.35,0,0,2.87,.12,.5,'xXYZ',1);m.set(M.METAL,0x2a2c2c);m.box(1.3,2.42,0,2.92,2.47,.75,'xXyYZ',9);
  // догадка: лампочка над дверью
  m.set(M.METAL,0x1b1c1e);m.box(2.06,2.66,0,2.16,2.74,.16,'xXyYZ',9);m.set(M.EMIT,0xffd9a0,.8);m.sphere(2.11,2.62,.13,.05,8);m.light(2.11,2.52,.22,0xffc27a,3,.08)}});
 dvor('крыло юг',[-21.06,22.87],[-30.99,20.98],[],{pipes:[.35]});
 O('брандмауэр',m=>{const L=OW(m,[-30.99,20.98],[-23.1,0]);wl(m,0xa49c86,0,2);ws(m,0,L,-.3,19.9,[],0,()=>0,2,2);m.pop();
  // остальные стороны дома далеко от прогулки: окна рисует шейдер
  const R=[[23.13,0],[28.03,1.28],[28.74,3.04],[29.44,4.78],[26.6,12.09],[21.58,25.06],[18.86,32.07],[6.9,27.98],[1.37,25.8],[2.76,21.79],[6.55,23.04],[8.78,16.33]];for(let i=0;i<R.length-1;i++){const a=R[i],b=R[i+1],l=hypot(b[0]-a[0],b[1]-a[1]),bays=l<1.7?0:max(1,round(l/3)),nx=(b[1]-a[1])/l,nz=-(b[0]-a[0])/l,Y=[[-.4,-.1],[4.3,1],[8.0,2],[11.7,3],[15.4,4],[19.0,5],[19.9,6]],n=max(1,round(l/6));m.set(M.FACADE,i<4?hx(0x9a8c6c):hx(0xd9c593),(1*16+5.01)/255);for(let j=0;j<Y.length-1;j++)for(let k=0;k<n;k++){const p=[lerp(a[0],b[0],k/n),lerp(a[1],b[1],k/n)],q=[lerp(a[0],b[0],(k+1)/n),lerp(a[1],b[1],(k+1)/n)],s=m.n;m.v(q[0],Y[j][0],q[1],nx,0,nz,bays*(k+1)/n,Y[j][1]);m.v(p[0],Y[j][0],p[1],nx,0,nz,bays*k/n,Y[j][1]);m.v(p[0],Y[j+1][0],p[1],nx,0,nz,bays*k/n,Y[j+1][1]);m.v(q[0],Y[j+1][0],q[1],nx,0,nz,bays*(k+1)/n,Y[j+1][1]);m.tri(s,s+1,s+2);m.tri(s,s+2,s+3)}}
  // крыша: скаты по улице и двору, верх плоский
  const H=[[-23.1,-.3],[23.4,-.3],[28.6,1],[30,4.8],[21.9,25.4],[19,32.5],[6.6,28.3],[1,26],[2.5,21.4],[6.2,22.5],[8.4,16.8],[-20.7,16.8],[-20.7,23.3],[-31.4,21.3]],I=[[-21.2,3.6],[21.6,3.6],[24.6,4.6],[25.6,6],[18.9,23],[17,27.6],[8.6,24.8],[6,24],[6.6,23.8],[9.8,24],[11.8,12.9],[-24.4,12.9],[-24.4,19],[-27.8,18.2]];m.set(M.TIN,0x54504a);const y0=20.28,y1=22.6;for(let i=0;i<H.length;i++){const j=(i+1)%H.length,a=H[i],b=H[j],c=I[j],d=I[i],s=m.n,N=[(b[1]-a[1]),0,-(b[0]-a[0])],l=hypot(N[0],N[2]);for(const[e,y]of[[a,y0],[b,y0],[c,y1],[d,y1]])m.v(e[0],y,e[1],N[0]/l*.55,.83,N[2]/l*.55,e[0],e[1]);m.tri(s,s+2,s+1);m.tri(s,s+3,s+2)}
  const t=K.shape.tess([I]),s=m.n;for(const e of I)m.v(e[0],y1,e[1],0,1,0,e[0],e[1]);for(let k=0;k<t.length;k+=3)m.tri(s+t[k],s+t[k+2],s+t[k+1])});

 // ─── чёрная лестница ───
 const FI=9.85*PI/180,SO=[-21.82,21.74],SW=2.19,LE=1.81,LW=5.92,SX=8.35,TR=(LW-LE)/12;
 // марши: север поднимается на восток, юг на запад; по снимкам двенадцать ступеней, внизу счёт подогнан под высоту двери (догадка)
 const RI1=(3.76-.15)/22,RI2=(7.93-3.76)/24,FLT=[[1,.15,14,RI1,(LW-LE)/14],[0,.15+14*RI1,8,RI1,TR],[1,3.76,12,RI2,TR],[0,3.76+12*RI2,12,RI2,TR],[1,7.93,12,RI2,TR],[0,7.93+12*RI2,12,RI2,TR]];
 const HL=[FLT[1][1],FLT[3][1],FLT[5][1]],LND=[3.76,7.93,FL];
 const inL=f=>P('les',m=>{m.push().T(SO[0],0,SO[1]).RY(PI-FI);f(m);m.pop()}); // x на запад вдоль марша, z на север
 // плиты повёрнуты к дому на десять градусов: край каждой прячется в толще стены, иначе угол торчит во двор
 const KR=z=>[(z*sin(FI)-.37)/cos(FI),8.897-.19*(z+.2)];
 inL(m=>{const mid=SW/2,box=(x0,y0,z0,x1,y1,z1,f)=>m.box(x0,y0,z0,x1,y1,z1,f,.4),pol=0x868177;
  const plita=(y,z0,z1,A,B,up)=>{const n=max(1,ceil((z1-z0)/.4)),k=max(1,ceil((B(z0)-A(z0))/.4)),s=m.n;for(let j=0;j<=n;j++){const z=lerp(z0,z1,j/n),a=A(z),b=B(z);for(let i=0;i<=k;i++){const x=lerp(a,b,i/k);m.v(x,y,z,0,up,0,x,z)}}
   for(let j=0;j<n;j++)for(let i=0;i<k;i++){const a=s+j*(k+1)+i,b=a+1,d=a+k+1,c=d+1;if(up>0){m.tri(d,c,b);m.tri(d,b,a)}else{m.tri(d,b,c);m.tri(d,a,b)}}};
  m.set(M.CONCRETE,pol);flatS(m,.15);
  for(const y of HL){box(LE-.3,y-.16,-.2,LE,y,SW+.7,'X');for(const u of[1,-1])plita(u>0?y:y-.16,-.2,SW+.7,z=>KR(z)[0],()=>LE,u)}
  LND.forEach((y,k)=>{const n=FLT[k*2+1][2],xs=LE+n*TR;m.set(M.CONCRETE,pol);box(LW,y-.16,-.2,LW+.3,y,SW+.4,'x');for(const u of[1,-1])plita(u>0?y:y-.16,-.2,SW+.4,()=>LW,z=>KR(z)[1],u);if(xs<LW-.02)box(xs,y-.16,-.2,LW,y,mid,'xXyYZ')});
  for(const[nn,y0,n,r,t]of FLT){const z0=nn?mid:-.2,z1=nn?SW+.7:mid;for(let i=0;i<n;i++){const a=nn?LW-i*t:LE+i*t,b=nn?a-t:a+t,x0=min(a,b),x1=max(a,b),y=y0+(i+1)*r;m.set(M.CONCRETE,sh(pol,-.05*h2(i,n)));m.box(x0,y-r,z0,x1,y,z1,(nn?'X':'x')+'Y',.35);
    // край ступени стёрт
    m.set(M.CONCRETE,0x9a958b);nn?m.box(x1-.035,y,z0,x1+.004,y+.002,z1,'Y',.5):m.box(x0-.004,y,z0,x0+.035,y+.002,z1,'Y',.5);
    const s=m.n,zz=mid,N=nn?-1:1,yb=y0+(i-.2)*r-.1,yc=y0+(i+.8)*r-.1;m.set(M.PLASTER,0xb9b5a8);const A=nn?[[a,yb],[a,y],[b,y],[b,yc]]:[[a,yb],[b,yc],[b,y],[a,y]];for(const e of A)m.v(e[0],e[1],zz,0,0,N,e[0],e[1]);m.tri(s,s+1,s+2);m.tri(s,s+2,s+3)}
   // низ марша
   const a=nn?LW:LE,b=nn?LW-n*t:LE+n*t,ya=y0-.2*r-.1,yb=ya+n*r;m.set(M.PLASTER,0xd5d2c8);nn?m.quad([a,ya,z1],[b-a,yb-ya,0],[0,0,z0-z1],.4):m.quad([a,ya,z0],[b-a,yb-ya,0],[0,0,z1-z0],.4)}
  function flatS(m,y){plita(y,-.2,SW+.7,z=>KR(z)[0],z=>KR(z)[1],1)}
  // перила ржавые: стойки через ступень, поручень
  const rail=(pts,z)=>{for(let k=0;k<pts.length-1;k++){const[a,ya]=pts[k],[b,yb]=pts[k+1],n=max(1,round(abs(b-a)/.17));m.set(M.METAL,0x5e4436);for(let i=0;i<=n;i++){const x=lerp(a,b,i/n),y=lerp(ya,yb,i/n);m.tube([[x,y-.04,z],[x,y+.9,z]],.008,4)}m.tube([[a,ya+.12,z],[b,yb+.12,z]],.012,4);m.set(M.METAL,0x6b4a3a);m.tube([[a,ya+.92,z],[b,yb+.92,z]],.022,6)}};
  for(const[nn,y0,n,r,t]of FLT){const a=nn?LW-.1:LE+.1,b=nn?LW-n*t+.1:LE+n*t-.1;rail([[a,y0+r*.6],[b,y0+n*r-.02]],mid+(nn?.05:-.05))}
  rail([[LW+.04,FL]],0);m.push().T(LW+.05,0,0).RY(-PI/2);rail([[mid,FL],[SW+.3,FL]],0);m.pop();
  // потолок
  m.set(M.PLASTER,0xeceae2);plita(15.65,-.2,SW+.7,z=>KR(z)[0],z=>KR(z)[1],-1)});
 // стены лестницы: низ оливковый с остатками синего, верх белый, граница идёт вдоль ступеней
 const stFloor=(s,side)=>{const o=[.15];for(const y of HL)if(s<LE)o.push(y);LND.forEach((y,k)=>{if(s>LW||side===0&&s>LE+FLT[k*2+1][2]*TR)o.push(y)});for(const[nn,y0,n,r,t]of FLT){if(nn!==side)continue;const k=nn?(LW-s)/t:(s-LE)/t;if(k>=0&&k<=n)o.push(y0+k*r)}return o};
 {const C=cos(FI),S=sin(FI),SP=p=>{const X=p[0]-SO[0],Z=p[1]-SO[1];return[-X*C-Z*S,X*S-Z*C]};
  P('les',m=>ES.les.forEach((e,i)=>{const ops=[...OPS.les[i]];if(i===2){ops.push({x0:e.x([-21.82,20.22]),x1:e.x([-21.82,21.30]),y0:-.03,y1:2.1});for(const y of LY)ops.push({x0:e.x([-21.82,20.10]),x1:e.x([-21.82,21.42]),y0:y+.62-.15,y1:y+2.75-.15})}
   on(m,'les',i,L=>skin(m,0,L,0,15.5,ops,.2,(x,y)=>{const p=e.w(x),[s,t]=SP(p),F=stFloor(s,t>SW/2?1:0);let f=.15;for(const v of F)if(v<y+.15+.12&&v>f)f=v;const h=y+.15-f,n=fb(p[0]*1.3+p[1]*1.3+i*9,y*1.3,4),n2=fb(p[0]*4+p[1]*4,y*4+7,3),n3=fb(p[0]*.7+p[1]*.7+3,y*.7,4),line=1.42+.05*(n-.5);
     let c=h<line?mx(mx(0x787255,0x6a6445,n),0x4f86a8,ss(.60,.68,n3*.6+n2*.4)*.55):mx(0xf1f6f9,0xd9d4c4,ss(.45,.75,n)*.8);if(h<line)c=mx(c,0xb9ad86,ss(.62,.70,n2)*.5);if(h<.22)c=mx(c,0x5c564a,.5);return sh(c,-.10*n2)},{uo:i*5}),.15)}))}
 // окна и дверь лестницы изнутри
 P('les',m=>on(m,'les',2,L=>{const e=ES.les[2],a=e.x([-21.82,20.10]),b=e.x([-21.82,21.42]);for(const y of LY){const o={x0:a,x1:b,y0:y+.62,y1:y+2.75};m.set(M.PLASTER,0xe9e6dc);rv(m,o,0,.42);m.set(M.GLOSS,0x9a8f7c);const z=-.42;for(const[p,q,r,s]of[[a,o.y0,a+.07,o.y1],[b-.07,o.y0,b,o.y1],[a,o.y0,b,o.y0+.07],[a,o.y1-.07,b,o.y1],[(a+b)/2-.04,o.y0,(a+b)/2+.04,o.y1],[a,o.y0+1.45,b,o.y0+1.51]])m.box(p,q,z-.05,r,s,z,'xXyYzZ',.8);m.glass=true;m.set(M.GLASS,0xdfe9ea,.14);m.quad([a,o.y0,z-.02],[b-a,0,0],[0,o.y1-o.y0,0],9);m.glass=false}
  m.set(M.PLASTER,0xcfc8b4);rv(m,{x0:e.x([-21.82,20.22]),x1:e.x([-21.82,21.30]),y0:.13,y1:2.25},0,.3)},0));

 // ─── что стоит и висит на лестнице ───
 // точка на стене лестницы: X чертежа, сторона (1 — северная стена, 0 — южная), высота от ступеней
 const LS=(X,side,f)=>{const i=side?1:3,e=ES.les[i],k=(X-e.a[0])/(e.b[0]-e.a[0]),p=[X,lerp(e.a[1],e.b[1],k)],C=cos(FI),S=sin(FI),s=-(p[0]-SO[0])*C-(p[1]-SO[1])*S;P('les',m=>on(m,'les',i,()=>{m.push().T(e.x(p),0,0);f(m,y=>{let r=.15;for(const v of stFloor(s,side))if(v<y+.6&&v>r)r=v;return r},s);m.pop()},0))};
 // рисунок на стене: около высоты y, h — низ над ступенями, a — наклон вдоль марша
 const ris=(X,side,y,n,w,h,o={})=>LS(X,side,(m,g)=>nak(m,n,0,g(y)+(o.h??.35),w,h,{z:.008,...(/sob|zhuk|pauk/.test(n)?{md:0,c:n==='pauk'?0x2e2a26:0x66401f,s:56}:{}),...o}));
 const NK=atan2(RI2,TR);
 ris(-23.3,1,5.9,'zhuk',.42,.49,{h:.5});ris(-22.6,0,5.9,'sob3',.62,.78,{h:.12});
 ris(-26.6,0,8.0,'pauk',.42,.42,{h:1.0});ris(-28.8,0,7.93,'zub',.62,.50,{h:.35});
 ris(-22.7,1,10.02,'nogi',.42,1.0,{h:.08});ris(-26.9,0,12.1,'akro',.62,.93,{h:.4});ris(-28.9,0,12.1,'lustra',.62,.70,{h:1.2});
 ris(-24.4,1,1.9,'zub',.55,.45,{h:.5,rot:NK});ris(-26.4,1,.9,'sob2',1.0,.67,{h:.5,rot:NK,});ris(-23.4,0,3.0,'pauk',.38,.38,{h:1.05});
 // счёт ступеней: красные цифры у последних ступеней перед окном
 [57,58,59].forEach((q,i)=>{const x=-24.62+i*.40;LS(x,1,(m,g)=>nak(m,'cifry',0,g(9.6+i*.17)+.16,.17,.19,{md:0,c:0x8c1210,s:60,sub:[i*84/512,0,(i+1)*84/512,1],z:.008}))});LS(-23.35,1,(m,g)=>nak(m,'cifry',0,g(10.0)+.2,.17,.17,{md:0,c:0x8c1210,s:60,sub:[.84,0,1,1],z:.008}));
 // три почтовых ящика с газетами
 [[-25.32,0x7f1d02],[-24.92,0x1a6a8a],[-24.52,0x6a3a12]].forEach(([x,c],i)=>LS(x,1,(m,g)=>{const y=g(9.3)+1.16;m.push().T(0,y,0);m.set(M.TIN,c);ub(m,-.14,0,0,.14,.36,.10,.012,.4);m.set(M.TIN,sh(c,-.35));m.box(-.10,.27,.10,.10,.285,.103,'Z',1);for(let k=0;k<3;k++)m.cyl(-.045+k*.045,.075,.099,.013,.004,8);m.set(M.METAL,0x8a7a58);m.box(-.02,.16,.10,.02,.2,.106,'xXyYZ',1);m.set(M.ATLAS,[1,1,1]);m.push().T(.01,.30,.055).RX(-.35).RZ(.12-.1*i);m.pic([-.09,0,0],[.18,0,0],[0,.24,0],A(i===1?'list2':'gaz1'),.4);m.push().RY(PI);m.pic([-.09,0,.001],[.18,0,0],[0,.24,0],A('list2'),.4);m.pop();m.pop();m.pop()}));
 // соседские двери на площадках ниже (догадка: на снимках их нет)
 for(const[k,c]of[[0,0x5a3a28],[1,0x4a4f3c]])P('les',m=>on(m,'les',0,()=>{m.push().T(ES.les[0].x([-28.45,18.45]),LND[k],0);kosyak(m,-.43,.43,2.08,sh(c,-.25),.10,.03);m.set(M.LEATHER,c);ub(m,-.43,.01,-.02,.43,2.08,.02,.012,.4);m.set(M.COPPER,0xb08a4a);for(let i=0;i<3;i++)for(let j=0;j<6;j++)m.sphere(-.28+i*.28,.3+j*.32,.02,.009,5);m.set(M.COPPER,0xa88846);m.sphere(.36,1.02,.045,.024,8);m.set(M.SMOOTH,0xe8e4d8);m.box(-.05,1.62,.02,.05,1.68,.024,'xXyYZ',1);m.pop()},0));
 // чай на полуплощадке у окна
 {const y=HL[2];P('les',m=>{m.push().T(-22.32,y,20.75);m.set(M.GLOSS,0x2c1a12);m.lathe([[0,.70],[.27,.70],[.30,.715],[.30,.74],[.285,.75],[0,.752]],28);m.lathe([[.0,.10],[.05,.11],[.035,.2],[.05,.34],[.03,.46],[.045,.62],[.09,.70]],14);for(let k=0;k<3;k++){const a=k/3*TAU+.4;m.tube([[0,.16,0],[cos(a)*.12,.14,sin(a)*.12],[cos(a)*.22,.03,sin(a)*.22],[cos(a)*.25,.015,sin(a)*.25]],t=>.022-.007*t,7)}
   // жёлтая салфетка, лампа с белым шаром
   m.set(M.SMOOTH,0xd9a93a);m.lathe([[0,.7555],[.17,.7555],[.172,.753]].reverse(),20);m.set(M.GLOSS,0xc98f22);m.push().T(-.05,.756,.04);m.lathe([[.0,0],[.07,0],[.072,.012],[.03,.03],[.022,.07],[.06,.12],[.062,.16],[.03,.20],[.036,.215],[0,.215]],16);m.set(M.EMIT,0xffe6bf,.72);m.sphere(0,.305,0,.092,16);m.light(0,.33,0,0xffd49a,2.2,.09);m.pop();
   // стакан в подстаканнике, блюдце
   m.push().T(.15,.756,-.08);m.set(M.CHROME,0xa8a49a);m.lathe([[0,0],[.036,0],[.038,.05],[.036,.055]],14);m.tube([[.037,.045,0],[.062,.045,0],[.064,.02,0],[.038,.012,0]],.0045,5);m.set(M.LIQUID,0x7a3412);m.cyl(0,.004,0,.031,.075,12);m.glass=true;m.set(M.GLASS,0xe6eeee,.18);m.cyl(0,.05,0,.034,.055,14,.034,false);m.glass=false;m.pop();m.set(M.GLOSS,0xece8de);m.push().T(.10,.756,.16);m.lathe([[0,.002],[.04,.002],[.065,.014],[.066,.017]],18);m.set(M.SMOOTH,0xf2efe6);for(let i=0;i<4;i++)m.box(-.03+i*.017,.006,-.01+.012*(i%2),-.018+i*.017,.018,.004+.012*(i%2),'xXYzZ',1);m.pop();m.pop();
   at(m,-22.34,20.10,175,()=>stul(m,0x2a1a14),y);
   // тюль и коралловая занавеска
   const zan=(z0,z1,y0,y1,c,d,k,x)=>{const n=46;m.set(M.PLASTER,c);const s=m.n;for(const e of[1,-1])for(let i=0;i<=n;i++){const t=i/n,z=lerp(z0,z1,t),f=sin(t*k*TAU)*d+sin(t*k*2.3*TAU+1)*d*.3,g=cos(t*k*TAU)*d*k*TAU/abs(z1-z0);for(let j=0;j<=6;j++){const w=j/6,X=x+f*(.35+.65*(1-w)),l=hypot(1,g);m.v(X-e*.002,lerp(y0,y1,w),z,e>0?1/l:-1/l,0,-g/l,z*2,w*3)}}for(const e of[0,1])for(let i=0;i<n;i++)for(let j=0;j<6;j++){const v=s+e*(n+1)*7+i*7+j;if(e)m.tri(v,v+7,v+8),m.tri(v,v+8,v+1);else m.tri(v,v+8,v+7),m.tri(v,v+1,v+8)}};
   const X=-21.97;zan(20.02,20.48,y+.05,y+2.86,0xf1f2ee,.026,7,X);zan(21.02,21.46,y+.05,y+2.86,0xf0c3b6,.030,7,X);m.set(M.METAL,0x3a2c20);m.tube([[X,y+2.90,19.9],[X,y+2.90,21.58]],.011,6);truba(m,[[-21.93,y,21.62],[-21.93,y+3.6,21.62]],.022,0x4a3326)});
  K.chair(...T(-22.32,21.40),D(3),{k:'v',c:0x9a5a2c,y,room:'les'});
  LS(-22.7,0,(m)=>{m.push().T(0,y,0);bat(m,-.35,7,0xc9aeb0);m.pop()})}
 // голые лампочки на лестнице
 const lampa=(X,Z,y,i=3.4,to=y+.55)=>P('les',m=>{m.set(M.SMOOTH,0x141416);m.tube([[X,to,Z],[X,y+.07,Z]],.004,4);m.cyl(X,y+.03,Z,.019,.07,9);m.set(M.EMIT,0xffe2b4,.95);m.sphere(X,y,Z,.034,10,.046);m.light(X,y-.03,Z,0xffd7a4,i,.05)});
 lampa(-28.5,19.35,14.55,4.6,15.6);lampa(-28.4,19.3,10.35,3.6,FL-.16);lampa(-28.4,19.3,6.35,3.4,7.77);lampa(-27.4,19.2,2.75,3.0,3.6);lampa(-22.7,20.55,2.0,3.0,2.29);
 // датчики света на площадках, чтобы людей на каждой освещало по-своему
 P('les',m=>{if(m.probe)for(const y of[1.35,HL[0]+1.2,HL[1]+1.2,HL[2]+1.2,LND[0]+1.2,LND[1]+1.2,FL+1.2])m.probe(HL.some(h=>abs(h+1.2-y)<.01)||y<2?-22.7:-28.4,y,HL.some(h=>abs(h+1.2-y)<.01)||y<2?20.6:19.6,'les')});
 // ─── снаружи: афиши парой, таблички ───
 O('афиши',m=>{const wal2=(x,y,z,dir,f)=>{m.push().T(x,y,z).RY(PI-dir*PI/180);f();m.pop()};
  // одна как положено, вторую повесили вверх ногами
  wal2(-6.885,0,6.9,90,()=>{m.set(M.ATLAS,[1,1,1]);m.pic([-.68,.95,.004],[.62,0,0],[0,.868,0],A('af1'),.4);const r=A('af2');m.pic([.06,.97,.004],[.62,0,0],[0,.868,0],[r[2],r[3],r[0],r[1]],.4)});
  // номер дома и таблички музея: своя надпись вместо настоящей, снимков вывески нет (догадка)
  wal2(-3.35,0,-.075,0,()=>{m.set(M.ATLAS,[1,1,1]);m.push().T(0,2.35,0);m.pic([-.36,0,.022],[.72,0,0],[0,.24,0],A('dom37'),.6);m.set(M.TIN,0x1d3f73);m.box(-.36,0,0,.36,.24,.021,'xXyY',1);m.pop()});
  wal2(-4.17,0,14.9,270,()=>{m.set(M.ATLAS,[1,1,1]);m.push().T(0,1.45,0);m.pic([-.2,0,.022],[.4,0,0],[0,.25,0],A('tabl'),.6);m.set(M.SMOOTH,0x17181a);m.box(-.2,0,0,.2,.25,.021,'xXyY',1);m.pop()});
  wal2(-21.055,0,19.88,90,()=>{m.set(M.ATLAS,[1,1,1]);m.push().T(0,1.42,0);m.pic([-.2,0,.022],[.4,0,0],[0,.25,0],A('tabl'),.6);m.set(M.SMOOTH,0x17181a);m.box(-.2,0,0,.2,.25,.021,'xXyY',1);m.pop()})});
 // ─── метки для play.js: где на листе лежат картинки, которые там двигаются ───
 for(const n of['sob1','sob2','ryba','roz','lad']){const r=A(n);K.mark('pic.'+n,r[0],r[1],r[2],r[3])}
}
