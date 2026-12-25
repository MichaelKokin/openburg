// ─── Где можно ходить: считается само, по готовой геометрии места. ───
// Режем место на клетки 12,5 см, в каждой собираем, что в ней стоит по высоте. Ходить можно там, где пол ровный,
// над ним есть место для головы и до ближайшей стены хватает расстояния. Ступени до 30 см — шаг, выше — препятствие.
const {floor,ceil,min,max,abs,hypot,round,PI}=Math;
export const MX=7000,ZN=id=>'p:'+id;// сдвиг мест по x и имя зоны
export const ry=a=>PI-a*PI/180;// сторона света → поворот предмета или человека (лицом туда)
export const hash=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.codePointAt(0),16777619);return h>>>0};
export const C=.125,U=.005,D=.004,HEAD=1.62,STEP=.3,BODY=.26;const NO=-32768,FAR=6;
// листва, буквы без фона, провода и вода не мешают
const SOFT=new Set([22,31,40,41]);
// m — сетка места, o: x0 z0 x1 z1 — границы, inside(x,z) — где разрешено, seeds [[x,z,y]] — откуда идём, lo hi — какие высоты нужны, ghosts [[i0,i1,g0,g1]] — что не мешает, off — сдвиг места по x
// клетки храним только там, где можно ходить: в каждой строке — отрезки [от, до, номер первой клетки]. Длинная улица наискось занимает 1–2 млн клеток вместо 28
function lines(o,W,H){const {x0,z0}=o,rs=new Int32Array(H+1),sp=[];let n=0;for(let j=0;j<H;j++){rs[j]=sp.length/3;const z=z0+(j+.5)*C,I=[];if(o.areas)for(const q of o.areas){const X=[];for(let i=0,k=q.length-1;i<q.length;k=i++){const a=q[i],b=q[k];if(a[1]>z!==b[1]>z)X.push((b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])}X.sort((a,b)=>a-b);for(let i=0;i+1<X.length;i+=2)I.push([max(0,ceil((X[i]-x0)/C-.5)),min(W-1,ceil((X[i+1]-x0)/C-.5)-1)])}else{let a=-1;for(let i=0;i<=W;i++){const y=i<W&&o.inside(x0+(i+.5)*C,z);if(y&&a<0)a=i;if(!y&&a>=0){I.push([a,i-1]);a=-1}}}
  I.sort((a,b)=>a[0]-b[0]);let c=null;for(const q of I){if(q[1]<q[0])continue;if(c&&q[0]<=c[1]+1)c[1]=max(c[1],q[1]);else{if(c){sp.push(c[0],c[1],n);n+=c[1]-c[0]+1}c=[...q]}}if(c){sp.push(c[0],c[1],n);n+=c[1]-c[0]+1}}rs[H]=sp.length/3;return{rs,sp:Int32Array.from(sp),n}}
export function survey(m,o){const {x0,z0,off=0,lo,hi,seeds}=o,W=ceil((o.x1-x0)/C),H=ceil((o.z1-z0)/C),P=m.pos,N=m.nrm,{rs,sp,n:NC}=lines(o,W,H);
 const at_=(i,j)=>{if(i<0||j<0||i>=W||j>=H)return-1;for(let k=rs[j]*3,e=rs[j+1]*3;k<e;k+=3)if(i<=sp[k+1])return i>=sp[k]?sp[k+2]+i-sp[k]:-1;return-1};
 // отрезки высот копим пачками: список, растущий удвоением, на телефоне не помещается
 const CH=1<<18,PK=[];let n=0,e_=CH,ck,y0,y1,fl;const more=()=>{PK.push([ck=new Int32Array(CH),y0=new Int16Array(CH),y1=new Int16Array(CH),fl=new Uint8Array(CH)]);e_=0};
 const LO=round((lo-.5)/U),HI=round((hi+.5)/U),put=(c,a,b,f)=>{a=floor(a/U+.5);b=floor(b/U+.5);if(b<LO||a>HI)return;if(e_===CH)more();ck[e_]=c;y0[e_]=max(a,NO+1);y1[e_]=min(b,32767);fl[e_++]=f;n++};
 const A=new Float64Array(48),B=new Float64Array(48),E=new Float64Array(48);
 // отсечь многоугольник полуплоскостью: k=0 по x, 2 по z; s=1 оставить больше v, −1 меньше
 const clip=(a,q,b,k,v,s)=>{let c=0;for(let i=0;i<q;i++){const j=i+1<q?i+1:0,p=(a[i*3+k]-v)*s,r=(a[j*3+k]-v)*s;if(p>=0){b[c*3]=a[i*3];b[c*3+1]=a[i*3+1];b[c*3+2]=a[i*3+2];c++}if(p>=0!==r>=0){const t=p/(p-r);for(let e=0;e<3;e++)b[c*3+e]=a[i*3+e]+(a[j*3+e]-a[i*3+e])*t;c++}}return c};
 const T1=new Float64Array(48),T2=new Float64Array(48);
 const tri=(a,b,c)=>{if(SOFT.has(N[a*4+3]))return;const ya=P[a*3+1],yb=P[b*3+1],yc=P[c*3+1],yl=min(ya,yb,yc),yh=max(ya,yb,yc);if(yl>hi||yh<lo)return;
  const xa=(P[a*3]-off-x0)/C,za=(P[a*3+2]-z0)/C,xb=(P[b*3]-off-x0)/C,zb=(P[b*3+2]-z0)/C,xc=(P[c*3]-off-x0)/C,zc=(P[c*3+2]-z0)/C;
  const i0=max(0,floor(min(xa,xb,xc))),i1=min(W-1,floor(max(xa,xb,xc))),j0=max(0,floor(min(za,zb,zc))),j1=min(H-1,floor(max(za,zb,zc)));if(i0>i1||j0>j1)return;
  const w=N[a*4+1]+N[b*4+1]+N[c*4+1]>246?1:0;if(i0===i1&&j0===j1){const c=at_(i0,j0);if(c>=0)put(c,yl,yh,w);return}
  A[0]=xa;A[1]=ya;A[2]=za;A[3]=xb;A[4]=yb;A[5]=zb;A[6]=xc;A[7]=yc;A[8]=zc;
  for(let j=j0;j<=j1;j++){const k0=rs[j]*3,k1=rs[j+1]*3;if(k0===k1||i0>sp[k1-2]||i1<sp[k0])continue;let q=3,s=A;if(j0!==j1){q=clip(A,3,T1,2,j,1);q=clip(T1,q,B,2,j+1,-1);s=B}if(q<1)continue;let xl=1e9,xh=-1e9;for(let k=0;k<q;k++){const x=s[k*3];if(x<xl)xl=x;if(x>xh)xh=x}
   const a0=max(i0,floor(xl)),a1=min(i1,floor(xh));for(let i=max(a0,sp[k0]),iz=min(a1,sp[k1-2]);i<=iz;i++){const cc=at_(i,j);if(cc<0)continue;let r=q,e=s;if(a0!==a1){r=clip(s,q,T2,0,i,1);r=clip(T2,r,E,0,i+1,-1);e=E}if(r<1)continue;let l=1e9,h=-1e9;for(let k=0;k<r;k++){const y=e[k*3+1];if(y<l)l=y;if(y>h)h=y}put(cc,l,h,w)}}};
 const gh=o.ghosts??[],free=(i,g)=>{for(const q of gh)if(i>=q[g]&&i<q[g+1])return true;return false};
 for(let i=0;i<m.ni;i+=3)if(!free(i,0))tri(m.idx[i],m.idx[i+1],m.idx[i+2]);for(let i=0;i<m.gidx.length;i+=3)if(!free(i,2))tri(m.gidx[i],m.gidx[i+1],m.gidx[i+2]);
 for(const b of o.blocks??[]){const X0=max(0,floor((b[0]-x0)/C)),X1=min(W-1,floor((b[3]-x0)/C)),Z0=max(0,floor((b[2]-z0)/C)),Z1=min(H-1,floor((b[5]-z0)/C));for(let j=Z0;j<=Z1;j++)for(let i=X0;i<=X1;i++){const c=at_(i,j);if(c>=0)put(c,b[1],b[4],0)}}
 // по клеткам и по высоте, соседние куски склеиваем
 const st=new Uint32Array(NC+1),each=f=>{for(let p=0,i=0;p<PK.length;p++){const q=PK[p];for(let e=0;e<CH&&i<n;e++,i++)f(q,e);if(f===lay)for(const a of PK[p].splice(0))a.buffer.transfer?.(0)}};
 const a0=new Int16Array(n),a1=new Int16Array(n),af=new Uint8Array(n),co=new Uint32Array(NC+1),lay=(q,e)=>{const i=at[q[0][e]]++;a0[i]=q[1][e];a1[i]=q[2][e];af[i]=q[3][e]};
 each((q,e)=>{st[q[0][e]+1]++});for(let i=0;i<NC;i++)st[i+1]+=st[i];const at=st.slice(0,NC);each(lay);let k=0;const S=[];
 for(let c=0;c<NC;c++){co[c]=k;const s=st[c],e=st[c+1];if(s===e)continue;S.length=0;for(let i=s;i<e;i++)S.push([a0[i],a1[i],af[i]]);if(S.length>1)S.sort((p,q)=>p[0]-q[0]);let[l,h,f]=S[0];for(let i=1;i<S.length;i++){const[a,b,g]=S[i];if(a<=h+4){if(b>h+1){h=b;f=g}else if(b>=h-1){f|=g;h=max(h,b)}}else{a0[k]=l;a1[k]=h;af[k++]=f;l=a;h=b;f=g}}a0[k]=l;a1[k]=h;af[k++]=f}co[NC]=k;
 // обход от входа: куда вообще можно дойти
 const HD=round(HEAD/U),SP=round(STEP/U),ix=new Uint16Array(NC),jz=new Uint16Array(NC);for(let j=0;j<H;j++)for(let k=rs[j]*3;k<rs[j+1]*3;k+=3)for(let i=sp[k],c=sp[k+2];i<=sp[k+1];i++,c++){ix[c]=i;jz[c]=j}
 const roof=(c,j)=>j+1<co[c+1]?a0[j+1]:32767;
 const next=(j,c2,jt)=>{if(c2<0)return-1;let b=-1,bd=SP+1;for(let q=co[c2];q<co[c2+1];q++){if(!af[q])continue;const d=abs(a1[q]-a1[j]);if(d<bd&&min(jt,roof(c2,q))-max(a1[q],a1[j])>=HD){b=q;bd=d}}return b};
 let V=0,kw=0;for(let i=0;i<k;i++)if(af[i])kw++;const id=new Int32Array(k).fill(-1),Q=new Int32Array(kw),cell=new Int32Array(kw),add=(j,c)=>{id[j]=V;Q[V]=j;cell[V++]=c};
 const miss=[];for(const s of seeds){const ci=floor((s[0]-x0)/C),cj=floor((s[1]-z0)/C);let b=-1,bc=0,bd=1e9;for(let e=0;e<=4&&b<0;e++)for(let v=-e;v<=e;v++)for(let u=-e;u<=e;u++){if(max(abs(u),abs(v))!==e)continue;const c=at_(ci+u,cj+v);if(c<0)continue;for(let q=co[c];q<co[c+1];q++){if(!af[q]||roof(c,q)-a1[q]<HD)continue;const d=abs(a1[q]*U-(s[2]??0));if(d<.6&&d<bd){b=q;bc=c;bd=d}}}if(b<0)miss.push(s);else if(id[b]<0)add(b,bc)}
 const DX=[1,-1,0,0],DZ=[0,0,1,-1],L=new Int32Array(kw*4);for(let e=0;e<V;e++){const j=Q[e],c=cell[e],i=ix[c],r=jz[c],t=roof(c,j);for(let d=0;d<4;d++){const c2=at_(i+DX[d],r+DZ[d]),q=next(j,c2,t);let g=-1;if(q>=0){if(id[q]<0)add(q,c2);g=id[q]}L[e*4+d]=g}}
 // расстояние до ближайшей преграды: волна от края внутрь
 const vx=new Int8Array(V).fill(99),vz=new Int8Array(V).fill(99),len=e=>vx[e]*vx[e]+vz[e]*vz[e];
 const ord=new Uint32Array(V);{const t=at.fill(0);for(let e=0;e<V;e++)t[cell[e]]++;for(let c=0,q=0;c<NC;c++){const w=t[c];t[c]=q;q+=w}for(let e=0;e<V;e++)ord[t[cell[e]]++]=e}
 for(let e=0;e<V;e++){for(let d=0;d<4;d++)if(L[e*4+d]<0){vx[e]=DX[d];vz[e]=DZ[d]}if(len(e)>1)for(const[p,q]of[[0,2],[0,3],[1,2],[1,3]]){const s=L[e*4+p],t=L[e*4+q];if((s<0||L[s*4+q]<0)&&(t<0||L[t*4+p]<0)&&len(e)>2){vx[e]=DX[p];vz[e]=DZ[q]}}}
 const pull=(e,s,dx,dz)=>{if(s<0||vx[s]===99)return;const x=vx[s]+dx,z=vz[s]+dz,l=x*x+z*z;if(l<len(e)&&l<=(FAR+1)*(FAR+1)){vx[e]=x;vz[e]=z}};
 for(let pass=0;pass<2;pass++){for(let q=0;q<V;q++){const e=ord[q],l=L[e*4+1],u=L[e*4+3];pull(e,l,-1,0);pull(e,u,0,-1);if(u>=0){pull(e,L[u*4+1],-1,-1);pull(e,L[u*4],1,-1)}pull(e,L[e*4],1,0)}for(let q=V-1;q>=0;q--){const e=ord[q],r=L[e*4],b=L[e*4+2];pull(e,r,1,0);pull(e,b,0,1);if(b>=0){pull(e,L[b*4],1,1);pull(e,L[b*4+1],-1,1)}pull(e,L[e*4+1],-1,0)}}
 const hh=new Int16Array(NC).fill(NO),dd=new Uint8Array(NC),xk=[],xh=[],xd=[];
 for(let q=0;q<V;q++){const e=ord[q],t=cell[e],d=min(255,round((min(FAR+.5,hypot(vx[e],vz[e]))-.5)*C/D)),y=a1[Q[e]];if(hh[t]===NO){hh[t]=y;dd[t]=d}else{xk.push(t);xh.push(y);xd.push(d)}}
 return{x0,z0,w:W,h:H,rs,sp,hh,dd,xk:Int32Array.from(xk),xh:Int16Array.from(xh),xd:Uint8Array.from(xd),miss,cells:V,parts:n}}
// ── ответы на вопросы игры: x, z — от начала места ──
export class Nav{constructor(d){Object.assign(this,d);this.ex=new Map();for(let i=0;i<d.xk.length;i++){const k=d.xk[i];(this.ex.get(k)??this.ex.set(k,[]).get(k)).push(d.xh[i],d.xd[i])}}
 // клетка: ближайший к y пол → [высота, расстояние до преграды]
 cell(i,j,y,r=.5){if(i<0||j<0||i>=this.w||j>=this.h)return null;let k=-1;const S=this.sp;for(let q=this.rs[j]*3,e=this.rs[j+1]*3;q<e;q+=3)if(i<=S[q+1]){if(i>=S[q])k=S[q+2]+i-S[q];break}if(k<0)return null;const h=this.hh[k];if(h===NO)return null;let b=h*U,d=this.dd[k],e=abs(b-y);const x=this.ex.get(k);if(x)for(let q=0;q<x.length;q+=2){const v=x[q]*U,f=abs(v-y);if(f<e){e=f;b=v;d=x[q+1]}}return e<=r?[b,d*D]:null}
 free(x,z,r=BODY,y=0){const u=(x-this.x0)/C-.5,v=(z-this.z0)/C-.5,i=floor(u),j=floor(v),a=u-i,b=v-j;let s=0;for(let q=0;q<4;q++){const p=q&1,t=q>>1,k=(p?a:1-a)*(t?b:1-b);if(k<1e-6)continue;const c=this.cell(i+p,j+t,y);s+=k*(c?c[1]:-C/2)}return s>=r-1e-4}
 floor(x,z,y=0,r=1.2){const c=this.cell(floor((x-this.x0)/C),floor((z-this.z0)/C),y,r);return c?c[0]:null}
 has(x,z,y=0,r=.5){return!!this.cell(floor((x-this.x0)/C),floor((z-this.z0)/C),y,r)}
 // ближайшая точка, где можно стоять
 near(x,z,y=0,r=BODY,R=4){if(this.free(x,z,r,y))return[x,z];for(let d=.15;d<R;d+=.15)for(let a=0;a<16;a++){const t=a*Math.PI/8+d,X=x+Math.sin(t)*d,Z=z-Math.cos(t)*d;if(this.free(X,Z,r,y))return[X,Z]}return null}
}
