// Конструктор статической геометрии. Один и тот же код работает в браузере и в Node (для расчёта света).
export function rng(seed){let s=seed>>>0||1;return()=>{s=(s+0x6D2B79F5)>>>0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const hex=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];
export const mixc=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
// Материалы: номер = слой текстуры (0..15), дальше — особые
export const M={PLASTER:0,STONE:1,BRICK:2,WBRICK:3,TILE:4,PLANK:5,WOOD:6,MARBLE:7,ASPHALT:8,PAVER:9,ROOF:10,LEATHER:11,TERRAZZO:12,SMOOTH:13,CONCRETE:14,GRASS:15,
 METAL:16,COPPER:17,GLOSS:18,EMIT:19,WIN:20,ATLAS:21,LEAF:22,GLASS:23,ATLASLIT:24,DJLIT:25,VINYL:26,CHROME:27,LIQUID:28,CARPAINT:29,SKIN:30,WATER:31,
 // город: брусчатка, листовая кровля, позолота, фасад с окнами (всё рисует шейдер)
 SETTS:32,TIN:33,GOLD:34,FACADE:35,PLATE:36,
 // старые фасады Некрасова (fasad_gl.js): стена, окно, кованая решётка, буквы без фона, провод (a — радиус/5 см)
 WALL:37,WIN2:38,GRATE:39,INK:40,WIRE:41,
 // кузов машины (cars.js): щели дверей по uv, грязь снизу (a — высота над дорогой/1.7)
 CAR:42,CARPIC:43};
export class Mesh{
 constructor(){this.cap=1<<16;this.n=0;this.pos=new Float32Array(this.cap*3);this.nrm=new Int8Array(this.cap*4);this.uv=new Float32Array(this.cap*2);this.col=new Uint8Array(this.cap*4);
  this.idx=new Uint32Array(1<<18);this.ni=0;this.gidx=[];this.chunks=[];this.lights=[];this.probes=[];this.m=[1,0,0,0, 0,1,0,0, 0,0,1,0];this.st=[];this.mat=0;this.c=[1,1,1];this.a=1;this.t=1;this.glass=false;this.zone='street'}
 grow(){this.cap*=2;const g=(o,T,k)=>{const b=new T(this.cap*k);b.set(o);return b};this.pos=g(this.pos,Float32Array,3);this.nrm=g(this.nrm,Int8Array,4);this.uv=g(this.uv,Float32Array,2);this.col=g(this.col,Uint8Array,4)}
 begin(name,zone){this.end();this.cur={name,zone,i0:this.ni,g0:this.gidx.length,v0:this.n}}
 end(){const c=this.cur;if(!c)return;c.i1=this.ni;c.g1=this.gidx.length;c.v1=this.n;const b=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(let i=c.v0;i<c.v1;i++)for(let k=0;k<3;k++){const p=this.pos[i*3+k];if(p<b[k])b[k]=p;if(p>b[k+3])b[k+3]=p}c.b=b;if(c.i1>c.i0||c.g1>c.g0)this.chunks.push(c);this.cur=null}
 // матрицы
 push(){this.st.push(this.m.slice());return this} pop(){this.m=this.st.pop();return this}
 T(x,y,z){const m=this.m;m[3]+=m[0]*x+m[1]*y+m[2]*z;m[7]+=m[4]*x+m[5]*y+m[6]*z;m[11]+=m[8]*x+m[9]*y+m[10]*z;return this}
 mul(r){const m=this.m,o=m.slice();for(let i=0;i<3;i++)for(let j=0;j<3;j++)m[i*4+j]=o[i*4]*r[j]+o[i*4+1]*r[3+j]+o[i*4+2]*r[6+j];return this}
 RY(a){const c=Math.cos(a),s=Math.sin(a);return this.mul([c,0,s,0,1,0,-s,0,c])}
 RX(a){const c=Math.cos(a),s=Math.sin(a);return this.mul([1,0,0,0,c,-s,0,s,c])}
 RZ(a){const c=Math.cos(a),s=Math.sin(a);return this.mul([c,-s,0,s,c,0,0,0,1])}
 S(x,y=x,z=x){return this.mul([x,0,0,0,y,0,0,0,z])}
 P(x,y,z){const m=this.m;return[m[0]*x+m[1]*y+m[2]*z+m[3],m[4]*x+m[5]*y+m[6]*z+m[7],m[8]*x+m[9]*y+m[10]*z+m[11]]}
 set(mat,c,a=1){this.mat=mat;if(c!==undefined)this.c=typeof c==='number'?hex(c):c;this.a=a;return this}
 v(x,y,z,nx,ny,nz,u,v){if(this.n>=this.cap)this.grow();const i=this.n++,m=this.m;
  this.pos[i*3]=m[0]*x+m[1]*y+m[2]*z+m[3];this.pos[i*3+1]=m[4]*x+m[5]*y+m[6]*z+m[7];this.pos[i*3+2]=m[8]*x+m[9]*y+m[10]*z+m[11];
  let a=m[0]*nx+m[1]*ny+m[2]*nz,b=m[4]*nx+m[5]*ny+m[6]*nz,c=m[8]*nx+m[9]*ny+m[10]*nz;const l=127/(Math.hypot(a,b,c)||1);
  this.nrm[i*4]=a*l;this.nrm[i*4+1]=b*l;this.nrm[i*4+2]=c*l;this.nrm[i*4+3]=this.mat;this.uv[i*2]=u;this.uv[i*2+1]=v;
  const c8=x=>x>=1?255:x<=0?0:x*255;this.col[i*4]=c8(this.c[0]);this.col[i*4+1]=c8(this.c[1]);this.col[i*4+2]=c8(this.c[2]);this.col[i*4+3]=c8(this.a);return i}
 tri(a,b,c){if(this.glass){this.gidx.push(a,b,c);return}if(this.ni+3>this.idx.length){const b2=new Uint32Array(this.idx.length*2);b2.set(this.idx);this.idx=b2}this.idx[this.ni++]=a;this.idx[this.ni++]=b;this.idx[this.ni++]=c}
 // четырёхугольник: угол o, стороны u и v; нормаль u×v; uv в метрах
 quad(o,u,v,t=this.t,uv0,N){const lu=Math.hypot(...u),lv=Math.hypot(...v);if(lu<1e-4||lv<1e-4)return;const nu=N?N[0]:Math.min(400,Math.max(1,Math.ceil(lu/t-.01))),nv=N?N[1]:Math.min(400,Math.max(1,Math.ceil(lv/t-.01)));
  const lf0=this.mat===22;let nx=u[1]*v[2]-u[2]*v[1],ny=u[2]*v[0]-u[0]*v[2],nz=u[0]*v[1]-u[1]*v[0];const l=1/Math.hypot(nx,ny,nz);nx*=l;ny*=l;nz*=l;
  const ou=lf0?-8:uv0?uv0[0]:(o[0]*u[0]+o[1]*u[1]+o[2]*u[2])/lu,ov=uv0?uv0[1]:(o[0]*v[0]+o[1]*v[1]+o[2]*v[2])/lv;const s=this.n,lf=this.mat===22,ku=lf?Math.max(1,Math.min(3,Math.round(lu/1.15))):lu,kv=lf?ku:lv;
  // края на полтора миллиметра внахлёст: иначе в стыках с разной нарезкой просвечивает небо
  const eu=lf?0:Math.min(.0015/lu,.01),ev=lf?0:Math.min(.0015/lv,.01);
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const a=i/nu,b=j/nv,p=i?i<nu?a:1+eu:-eu,q=j?j<nv?b:1+ev:-ev;this.v(o[0]+u[0]*p+v[0]*q,o[1]+u[1]*p+v[1]*q,o[2]+u[2]*p+v[2]*q,nx,ny,nz,ou+ku*a,ov+kv*b)}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const k=s+j*(nu+1)+i;this.tri(k,k+1,k+nu+2);this.tri(k,k+nu+2,k+nu+1)}}
 // ветка или пучок травы с фотографии: o — низ стебля, d — куда растёт (длина = размер), w — ширина (вектор), k — номер снимка (0–3 липа и вяз, 4–5 трава, 6 дуб), c — середина кроны для мягкого света
 spray(o,d,w,k,c,bend=.12){const s=this.n,q=k%4,r=k>>2,L=Math.hypot(...d),nz=[w[1]*d[2]-w[2]*d[1],w[2]*d[0]-w[0]*d[2],w[0]*d[1]-w[1]*d[0]],nl=Math.hypot(...nz)||1;this.mat=22;for(let j=0;j<3;j++)for(let i=0;i<2;i++){const b=j/2,a=i-.5,f=bend*L*(b*b)/nl,x=o[0]+d[0]*b+w[0]*a+nz[0]*f,y=o[1]+d[1]*b+w[1]*a+nz[1]*f,z=o[2]+d[2]*b+w[2]*a+nz[2]*f;let n;if(c){n=[x-c[0],(y-c[1])*1.15+.35,z-c[2]]}else n=[nz[0]*.3,nl,nz[2]*.3];this.v(x,y,z,...n,q+.008+i*.984,r+.992-b*.984)}for(let j=0;j<2;j++){const e=s+j*2;this.tri(e,e+1,e+3);this.tri(e,e+3,e+2)}return this}
 // крона: пучки веток растут от концов сучьев наружу; ends = [[конец],[откуда рос]]
 crown(R,ends,c,o={}){for(const[e,p]of ends){let d=[e[0]-p[0],e[1]-p[1],e[2]-p[2]];const l=Math.hypot(...d)||1;d=d.map(v=>v/l);const g=(o.g??.5)+(R()-.5)*.10;for(let k=0;k<(o.n??6);k++){const S=(o.s??1.5)*(.72+R()*.5),q=[d[0]+(R()-.5)*1.9,d[1]+(R()-.42)*1.5,d[2]+(R()-.5)*1.9],ql=Math.hypot(...q)||1,v=q.map(t=>t/ql*S);let a=[R()-.5,R()-.5,R()-.5];const dt=(a[0]*v[0]+a[1]*v[1]+a[2]*v[2])/(S*S);a=a.map((t,i)=>t-v[i]*dt);const al=Math.hypot(...a)||1,w=a.map(t=>t/al*S*.98);const b=(R()-.35)*.55,O=[e[0]-d[0]*b-v[0]*.22,e[1]-d[1]*b-v[1]*.22,e[2]-d[2]*b-v[2]*.22];const dx=(O[0]+v[0]*.6-c[0])/(o.rx??2.6),dy=(O[1]+v[1]*.6-c[1])/(o.ry??2.6),dz=(O[2]+v[2]*.6-c[2])/(o.rx??2.6),sh=Math.min(1,.62+.38*Math.hypot(dx,dy,dz));this.set(M.LEAF,[g*sh*(o.c?.[0]??1),(g+R()*.03)*sh*(o.c?.[1]??1),g*sh*(o.c?.[2]??1)],R());this.spray(O,v,w,(o.k??[0,1,2])[R()*(o.k?.length??3)|0],c)}}return this}
 // прямоугольник с uv 0..1 из атласа r=[u0,v0,u1,v1]
 pic(o,u,v,r,t=.5){let nx=u[1]*v[2]-u[2]*v[1],ny=u[2]*v[0]-u[0]*v[2],nz=u[0]*v[1]-u[1]*v[0];const lu=Math.hypot(...u),lv=Math.hypot(...v),nu=Math.max(1,Math.ceil(lu/t)),nv=Math.max(1,Math.ceil(lv/t)),s=this.n;
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const a=i/nu,b=j/nv;this.v(o[0]+u[0]*a+v[0]*b,o[1]+u[1]*a+v[1]*b,o[2]+u[2]*a+v[2]*b,nx,ny,nz,r[0]+(r[2]-r[0])*a,r[3]+(r[1]-r[3])*b)}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const k=s+j*(nu+1)+i;this.tri(k,k+1,k+nu+2);this.tri(k,k+nu+2,k+nu+1)}}
 // коробка; f — какие грани рисовать: x X y Y z Z (большая = плюс)
 box(x0,y0,z0,x1,y1,z1,f='xXyYzZ',t=this.t){const X=x1-x0,Y=y1-y0,Z=z1-z0;
  if(f.includes('Z'))this.quad([x0,y0,z1],[X,0,0],[0,Y,0],t);if(f.includes('z'))this.quad([x1,y0,z0],[-X,0,0],[0,Y,0],t);
  if(f.includes('X'))this.quad([x1,y0,z1],[0,0,-Z],[0,Y,0],t);if(f.includes('x'))this.quad([x0,y0,z0],[0,0,Z],[0,Y,0],t);
  if(f.includes('Y'))this.quad([x0,y1,z1],[X,0,0],[0,0,-Z],t);if(f.includes('y'))this.quad([x0,y0,z0],[X,0,0],[0,0,Z],t)}
 // коробка с фаской: ловит блики на рёбрах
 // бока и низ сходятся по нижнему краю; число узлов считается по прежним размерам, чтобы подходил старый свет
 rbox(x0,y0,z0,x1,y1,z1,b=.012,t=this.t){const X=x1-x0,Y=y1-y0,Z=z1-z0;b=Math.min(b,X/2.01,Y/2.01,Z/2.01);const X2=X-2*b,Y2=Y-2*b,Z2=Z-2*b,k=b,c=l=>Math.min(400,Math.max(1,Math.ceil(l/t-.01))),n=(o,u,v,a,e)=>{if(a>=1e-4&&e>=1e-4)this.quad(o,u,v,t,undefined,[c(a),c(e)])},q=(o,u,v)=>this.quad(o,u,v,t),w=Math.hypot(k,k),H=[0,Y2+k,0];
  n([x0+k,y0,z1],[X2,0,0],H,X2,Y2);n([x1-k,y0,z0],[-X2,0,0],H,X2,Y2);n([x1,y0,z1-k],[0,0,-Z2],H,Z2,Y2);n([x0,y0,z0+k],[0,0,Z2],H,Z2,Y2);q([x0+k,y1,z1-k],[X2,0,0],[0,0,-Z2]);n([x0,y0,z0],[X,0,0],[0,0,Z],X2,Z2);
  q([x0+k,y1-k,z1],[X2,0,0],[0,k,-k]);q([x1-k,y1-k,z0],[-X2,0,0],[0,k,k]);q([x1,y1-k,z1-k],[0,0,-Z2],[-k,k,0]);q([x0,y1-k,z0+k],[0,0,Z2],[k,k,0]);
  n([x1-k,y0,z1],[k,0,-k],H,w,Y2);n([x0,y0,z1-k],[k,0,k],H,w,Y2);n([x1,y0,z0+k],[-k,0,-k],H,w,Y2);n([x0+k,y0,z0],[-k,0,k],H,w,Y2)}
 // тело вращения вокруг y: профиль [[r,y],...] снизу вверх
 lathe(p,seg=12,a0=0,a1=Math.PI*2){const s=this.n,n=p.length;let L=0;const ls=[0];for(let i=1;i<n;i++){L+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);ls.push(L)}
  for(let i=0;i<n;i++){const q0=p[Math.max(0,i-1)],q1=p[Math.min(n-1,i+1)];let nr=q1[1]-q0[1],ny=q0[0]-q1[0];const l=Math.hypot(nr,ny)||1;nr/=l;ny/=l;
   for(let j=0;j<=seg;j++){const a=a0+(a1-a0)*j/seg,c=Math.cos(a),d=Math.sin(a);this.v(p[i][0]*c,p[i][1],p[i][0]*d,nr*c,ny,nr*d,a*.3,ls[i])}}
  for(let i=0;i<n-1;i++)for(let j=0;j<seg;j++){const k=s+i*(seg+1)+j;this.tri(k,k+seg+1,k+seg+2);this.tri(k,k+seg+2,k+1)}}
 cyl(x,y0,z,r,h,seg=10,r2=r,cap=true){this.push().T(x,y0,z);const a=Math.max(r,r2);this.lathe([[r,0],[r2,h]],seg);if(cap){this.lathe([[r2,h],[0,h]],seg);this.lathe([[0,0],[r,0]],seg)}this.pop()}
 sphere(x,y,z,r,seg=10,ry=r){const p=[];const n=Math.max(4,seg>>1);for(let i=0;i<=n;i++){const a=-Math.PI/2+Math.PI*i/n;p.push([Math.max(0,Math.cos(a)*r),Math.sin(a)*ry])}this.push().T(x,y,z).lathe(p,seg);this.pop()}
 // трубка по точкам
 tube(pts,r,seg=6,closed=false){const n=pts.length,s=this.n;let ref=null,L=0;const N=closed?n+1:n;for(let i=0;i<N;i++){const p=pts[i%n],a=pts[closed?(i-1+n)%n:Math.max(0,i-1)],b=pts[closed?(i+1)%n:Math.min(n-1,i+1)];let t=[b[0]-a[0],b[1]-a[1],b[2]-a[2]];let l=Math.hypot(...t)||1;t=t.map(x=>x/l);
   if(!ref)ref=Math.abs(t[1])<.9?[0,1,0]:[1,0,0];let d=ref[0]*t[0]+ref[1]*t[1]+ref[2]*t[2],u=[ref[0]-t[0]*d,ref[1]-t[1]*d,ref[2]-t[2]*d];l=Math.hypot(...u)||1;u=u.map(x=>x/l);ref=u;const w=[t[1]*u[2]-t[2]*u[1],t[2]*u[0]-t[0]*u[2],t[0]*u[1]-t[1]*u[0]];
   const R=typeof r==='function'?r(i/(N-1)):r;if(i)L+=Math.hypot(p[0]-pts[(i-1)%n][0],p[1]-pts[(i-1)%n][1],p[2]-pts[(i-1)%n][2]);
   for(let j=0;j<=seg;j++){const g=j/seg*Math.PI*2,c=Math.cos(g),e=Math.sin(g),nx=u[0]*c+w[0]*e,ny=u[1]*c+w[1]*e,nz=u[2]*c+w[2]*e;this.v(p[0]+nx*R,p[1]+ny*R,p[2]+nz*R,nx,ny,nz,g*R,L)}}
  for(let i=0;i<N-1;i++)for(let j=0;j<seg;j++){const k=s+i*(seg+1)+j;this.tri(k,k+1,k+seg+2);this.tri(k,k+seg+2,k+seg+1)}}
 // плоский многоугольник (выпуклый) в плоскости z
 fan(pts,z,nz=1){const s=this.n;for(const p of pts)this.v(p[0],p[1],z,0,0,nz,p[0],p[1]);for(let i=1;i<pts.length-1;i++)nz>0?this.tri(s,s+i,s+i+1):this.tri(s,s+i+1,s+i)}
 light(x,y,z,c,i,r=.08,o={}){const p=this.P(x,y,z),k=typeof c==='number'?hex(c).map(v=>Math.pow(v,2.2)):c;this.lights.push({p,c:k.map(v=>v*i),r,zone:o.zone||this.zone,room:this.cur?.room,g:o.g||0,cone:o.cone||0,s:o.s===undefined?1:o.s,on:o.on||null,k:o.k||0});return this}
 probe(x,y,z,r){this.probes.push([...this.P(x,y,z),this.zone]);if(r)this.probes.at(-1).push(r)}
}
export const lerp=(a,b,t)=>a+(b-a)*t;
export const arc=(cx,cy,r,a0,a1,n)=>{const o=[];for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;o.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r])}return o};
