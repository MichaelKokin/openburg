// Бюсты: памятник Маяковскому и фарфоровый Некрасов в «Хрониках». Форма задана формулой и превращается в сетку. Живые люди — в folk.js
import {M} from './mesh.js';
const {min,max,abs,sqrt,hypot,sin,cos,exp,PI}=Math;
const smin=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25},smax=(a,b,k)=>-smin(-a,-b,k);
const ell=(x,y,z,cx,cy,cz,rx,ry,rz)=>{x=(x-cx)/rx;y=(y-cy)/ry;z=(z-cz)/rz;const k0=sqrt(x*x+y*y+z*z),a=x/rx,b=y/ry,c=z/rz,k1=sqrt(a*a+b*b+c*c);return k1<1e-6?-min(rx,ry,rz):k0*(k0-1)/k1};
const cap=(x,y,z,ax,ay,az,bx,by,bz,r0,r1=r0)=>{const px=x-ax,py=y-ay,pz=z-az,dx=bx-ax,dy=by-ay,dz=bz-az;let t=(px*dx+py*dy+pz*dz)/(dx*dx+dy*dy+dz*dz);t=t<0?0:t>1?1:t;const u=px-dx*t,v=py-dy*t,w=pz-dz*t;return sqrt(u*u+v*v+w*w)-(r0+(r1-r0)*t)};
const n3=(x,y,z)=>sin(x*1.7+sin(y*1.3+1)*1.1)*sin(y*1.9+sin(z*1.5)*1.2)*sin(z*1.6+sin(x*1.4+2)*1.1);
const cl=(x,a,b)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
// ── голова ── начало координат между ушами, лицо к +z
export function headSDF(h){const W=h.w??1,J=h.jaw??1,C=h.chin??1,N=h.nl??1,NW=h.nw??1,NP=h.np??0,HK=h.hook??0,B=h.brow??1,CK=h.cheek??1,LP=h.lip??1,FL=h.len??0,ES=h.ear??1,st=h.hair??1,bd=h.beard??0,NK=h.neck??1,ED=h.ed??0;let mat=0;
 const f=(x,y,z)=>{const X=abs(x);mat=0;let d=ell(x,y,z,0,3.6,-1.2,7.4*W,8.7,9.3);d=smin(d,ell(x,y,z,0,-1.5-FL*.4,1.7,6.2*W,8.4+FL*.5,6.9),2.6);d=smin(d,ell(X,y,z,1.2,-6.1-FL,2.5,4.4*J,3.9,5.3),2.4);d=smin(d,ell(x,y,z,0,-9.7-FL,6.3,2.2*C,1.7,1.9),2);d=smin(d,ell(X,y,z,4.35*W,-1.4,5.3,2.2,1.6*CK,1.9*CK),1.8);
  d=smin(d,cap(X,y,z,1.1,2.05,7.6,4.3*W,1.75,6.2,.9*B),1.3);d=smax(d,-ell(X,y,z,3.2,.15,8.9,1.95,1.05,1.5),1.1);
  // веки и глаз
  const ey=sqrt((X-3.15)**2+(y-.1)**2+(z-(6.45-ED))**2),slit=(sqrt(((X-3.2)/1.42)**2+((y-.08)/.56)**2)-1)*.5;let eye=ey-1.2;const lid=smax(ey-1.37,-slit,.12);d=smin(d,lid,.35);if(eye<d){d=eye;mat=3}
  // нос
  let n=cap(x,y,z,0,1.7,7.7,0,-2.3*N,9.55+NP+HK*.2,.55*NW+.12,.8*NW);if(HK)n=smin(n,ell(x,y,z,0,-.3*N,9.0+HK*.75,.62,1.5,.75),.9);n=smin(n,ell(x,y,z,0,-2.75*N-HK*.35,9.95+NP,.95*NW,.82,.95),.7);n=smin(n,ell(X,y,z,1.12*NW,-3.0*N,8.75+NP*.6,.8*NW,.68,.95),.55);n=smax(n,-ell(X,y,z,.55*NW,-3.72*N,9.25+NP,.4,.42,.6),.25);const d1=smin(d,n,.95);if(d1<d&&mat===3&&n<eye)mat=0;d=mat===3?min(d,n):d1;
  // рот
  const my=-5.5-FL*.75;d=smin(d,ell(x,y,z,0,my,6.9,3,2.1,1.85),1.2);d=smin(d,ell(X,y,z,.5,my+.42,8.55,1.85,.44*LP,.6),.3);d=smin(d,ell(x,y,z,0,my-.5,8.4,1.95,.55*LP,.65),.35);d=smax(d,-ell(x,y,z,0,my,9.2,2.35,.09,1),.16);
  // уши
  let e=ell(X-(y*.06),y,z-(y*.18),7.5*W,-.5,-1,.85*ES,3.05*ES,1.85*ES);e=smax(e,-ell(X,y,z-(y*.18),8.35*W,-.2,-.5,.75,2*ES,1.05*ES),.35);d=smin(d,e,.55);
  // шея
  d=smin(d,cap(x,y,z,0,-6,-2.6,0,-19,-4.2,5.1*NK,5.9*NK),1.8);if(!h.f)d=smin(d,ell(x,y,z,0,-11.8,2.1,1,1.4,1.1),1.1);
  // волосы: всё, что выше и позади линии роста
  const s=(y-(h.hl??6.4))*.68-(z-7.4)*.735-max(0,X-4.6)*.32+(X<4?(h.wp??0)*(1-X/4):0),nz=n3(x*.42,y*.42,z*.42);let H=1e3;const cr=(t,o=0)=>ell(x,y,z,0,3.6+o,-1.2,7.4*W+t,8.7+t,9.3+t);
  if(st===1)H=smax(cr(.95+.25*nz+.5*ss(3,10,y)),-s,.7);
  else if(st===8){H=smax(cr(.38),-s,.4);H=smin(H,smax(ell(x+1.2,y,z,0,10.4,.6,6.2*W,3.6+.4*nz,8.1),-(s+.4),.9),1.2)}
  else if(st===2||st===3){const L=st===2?-17:-7.5;H=smax(cr(1.15+.18*nz),-s,.7);let c=ell(x,y,z,0,-2,-2.9,8.5*W,st===2?20:11.5,7.6);c=smax(c,z-(1.2+(y<-3?.12*(y+3):0))-max(0,X-6.3)*1.9,.8);c=smax(c,L-y,1.6);c=smax(c,y-6,2);H=smin(H,c+.22*sin(x*2.3+nz*2)*.6,1.3)}
  else if(st===4){H=smax(cr(.6),-s,.5);H=smin(H,ell(x,y,z,0,8.6,-9.2,3.5+.2*nz,3.4,3.3),.8)}
  else if(st===5)H=smax(cr(2.7+.95*n3(x*.85,y*.85,z*.85)+.8*ss(0,9,y)),-(s+.3),1);
  else if(st===10){H=smax(cr(.7),-s,.5);H=smin(H,cap(x,y,z,0,2,-10.5,0,-13,-10,2.3,1.2)+.15*nz,1)}
  if(st===6||st===9){H=1e3;let c=smax(cr(st===6?1.15:.9,st===6?.7:0),-(y-(st===6?2.9:4.6)-(st===9?0:(z<0?-z*.18:0)*-1)),.35);if(st===6)c=smin(c,abs(hypot(hypot(x/(W*.98),z+1.2)-8.6*1.02)+0)-9e9<0?hypot(hypot(x/W*1.05,(z+1.2)*.86)-8.15,(y-3.9)*.42)-.72:1e3,.3);else c=min(c,smax(ell(x,y,z,0,4.7,9.5,6.3,.55,6.4),-(z-5),.3));if(c<d){d=c;mat=2}if(h.hair2)H=smax(cr(.6),-s,.5)}
  // короткая стрижка с залысинами
  else if(st===11)H=smax(cr(.46+.12*nz+.2*ss(4,11,y)),-(s-.55*ss(1.6,4.4,X)*ss(9,3,X)),.45);
  if(st===0||st===7)H=1e3;
  if(H<d+.02&&mat!==2){d=smin(d,H,.12);mat=1}
  if(bd>=2){let b=smax(ell(x,y,z,0,-6-FL,2.2,5.4*J+.55,5.6,6.4)-.15+.22*n3(x*1.6,y*1.6,z*1.6),-(z-1.2-(y+6)*-.35),.8);b=smax(b,y+2.8-(X>3.4?(X-3.4)*.9:0),.6);b=smax(b,-(sqrt((x/2.6)**2+((y-my)/(1.05))**2)-1)*1.2,.3);if(bd===3)b=smin(b,ell(x,y,z,0,-11.5-FL,5.3,3.9,4.6,3.2)+.25*nz,1.6);const mo=ell(X,y,z,1.25,my+1.15,8.55,1.75,.5,.7)+.08*nz;b=min(b,mo);if(b<d){d=b;mat=1}}
  if(bd===4){const mo=ell(X,y,z,1.4,my+1.15-X*.12,8.7,2.1,.6,.75);if(mo<d){d=mo;mat=1}}
  return d};f.mat=()=>mat;return f}
// ── тело ── ноги на y=0
export function polygonize(f,b,h,w=1.35){const nx=Math.ceil((b[3]-b[0])/h)+1,ny=Math.ceil((b[4]-b[1])/h)+1,nz=Math.ceil((b[5]-b[2])/h)+1,V=new Float32Array(nx*ny*nz).fill(1e3),K=6,lim=K*h*.9+h;const act=[];for(let k=0;k<nz-1;k+=K)for(let j=0;j<ny-1;j+=K)for(let i=0;i<nx-1;i+=K){const d=f(b[0]+(i+K/2)*h,b[1]+(j+K/2)*h,b[2]+(k+K/2)*h);if(abs(d)<lim*w)act.push([i,j,k])}
 const id=(i,j,k)=>i+nx*(j+ny*k);for(const[a,c,e]of act)for(let k=e;k<=min(e+K,nz-1);k++)for(let j=c;j<=min(c+K,ny-1);j++)for(let i=a;i<=min(a+K,nx-1);i++){const q=id(i,j,k);if(V[q]===1e3)V[q]=f(b[0]+i*h,b[1]+j*h,b[2]+k*h)}
 const ix=new Int32Array(nx*ny*nz).fill(-1),P=[];const E=[[0,0,0,1,0,0],[0,1,0,1,1,0],[0,0,1,1,0,1],[0,1,1,1,1,1],[0,0,0,0,1,0],[1,0,0,1,1,0],[0,0,1,0,1,1],[1,0,1,1,1,1],[0,0,0,0,0,1],[1,0,0,1,0,1],[0,1,0,0,1,1],[1,1,0,1,1,1]];
 for(const[a,c,e]of act)for(let k=e;k<min(e+K,nz-1);k++)for(let j=c;j<min(c+K,ny-1);j++)for(let i=a;i<min(a+K,nx-1);i++){let m=0;for(let q=0;q<8;q++)if(V[id(i+(q&1),j+(q>>1&1),k+(q>>2))]<0)m|=1<<q;if(m===0||m===255)continue;let x=0,y=0,z=0,n=0;for(const q of E){const A=V[id(i+q[0],j+q[1],k+q[2])],B=V[id(i+q[3],j+q[4],k+q[5])];if(A<0!==B<0){const t=A/(A-B);x+=q[0]+(q[3]-q[0])*t;y+=q[1]+(q[4]-q[1])*t;z+=q[2]+(q[5]-q[2])*t;n++}}ix[id(i,j,k)]=P.length/3;P.push(b[0]+(i+x/n)*h,b[1]+(j+y/n)*h,b[2]+(k+z/n)*h)}
 const I=[];const quad=(a,b2,c,d,fl)=>{if(a<0||b2<0||c<0||d<0)return;fl?I.push(a,b2,c,a,c,d):I.push(a,c,b2,a,d,c)};
 for(const[a,c,e]of act)for(let k=e;k<min(e+K,nz-1);k++)for(let j=c;j<min(c+K,ny-1);j++)for(let i=a;i<min(a+K,nx-1);i++){const v=V[id(i,j,k)]<0;if(j&&k&&v!==V[id(i+1,j,k)]<0)quad(ix[id(i,j-1,k-1)],ix[id(i,j,k-1)],ix[id(i,j,k)],ix[id(i,j-1,k)],v);if(i&&k&&v!==V[id(i,j+1,k)]<0)quad(ix[id(i-1,j,k-1)],ix[id(i-1,j,k)],ix[id(i,j,k)],ix[id(i,j,k-1)],v);if(i&&j&&v!==V[id(i,j,k+1)]<0)quad(ix[id(i-1,j-1,k)],ix[id(i,j-1,k)],ix[id(i,j,k)],ix[id(i-1,j,k)],v)}
 const n=P.length/3,N=new Float32Array(n*3),e=h*.35;for(let i=0;i<n;i++){let x=P[i*3],y=P[i*3+1],z=P[i*3+2],g;for(let q=0;q<2;q++){const d=f(x,y,z),gx=f(x+e,y,z)-d,gy=f(x,y+e,z)-d,gz=f(x,y,z+e)-d,l=hypot(gx,gy,gz)||1;g=[gx/l,gy/l,gz/l];if(q<1){const s=cl(d*min(1,e/l*1),-h*.5,h*.5)*.8;x-=g[0]*s;y-=g[1]*s;z-=g[2]*s}}P[i*3]=x;P[i*3+1]=y;P[i*3+2]=z;N[i*3]=g[0];N[i*3+1]=g[1];N[i*3+2]=g[2]}
 return{P:new Float32Array(P),N,I:new Uint32Array(I),n}}
// бюст Маяковского: собственная лепка крупными плоскостями
export function bustMesh(m,H){const hd=headSDF({w:1.03,jaw:1.18,chin:1.25,nl:1.06,nw:1.12,brow:1.35,cheek:1.12,lip:1.05,len:.5,hair:0,neck:1.12,ed:.4});const f=(x,y,z)=>{let d=hd(x,y,z);const s=(y-6)*.62-(z-7)*.7,n=n3(x*.33,y*.33,z*.33);d=smin(d,smax(ell(x,y,z,0,4,-1.2,8.3,9.6+.5*n,9.9),-s,.6),.4);d=smin(d,cap(x,y,z,-10,-23,-4,10,-23,-4,8),5);d=smax(d,-(y+26),.4);return d+.12*n3(x*.9,y*.9,z*.9)};
 const g=polygonize(f,[-20,-28,-16,20,16,15],.62),k=H/42;m.set(M.STONE,0xb98d84);const s=m.n;for(let i=0;i<g.n;i++)m.v(g.P[i*3]*k,(g.P[i*3+1]+26)*k,g.P[i*3+2]*k,g.N[i*3],g.N[i*3+1],g.N[i*3+2],(g.P[i*3]+g.P[i*3+2]*.7)*k,g.P[i*3+1]*k);for(let i=0;i<g.I.length;i+=3)m.tri(s+g.I[i],s+g.I[i+1],s+g.I[i+2])}
// бюстик Некрасова со стойки «Хроник»: залысины, вихры за ушами, усы, бабочка, отвороты. Лепка по фото, одна сетка на все копии
let NK=null;
export function nekrasovMesh(m,H,c=0xf1ede3){if(!NK){const hd=headSDF({w:.95,jaw:.92,chin:.9,nl:1.05,nw:1.0,brow:1.15,cheek:1.12,len:.9,hair:0,neck:1.0,ed:.25,f:1}),my=-6.2;
 const f=(x,y,z)=>{const X=abs(x);let d=hd(x,y,z);
  // вихры за ушами и на затылке
  if(y>-12&&z<5){const an=Math.atan2(z+1.2,X),st=.17*sin(an*15+y*.9+sin(y*.7)*1.3)+.22*n3(x*.55,y*.55,z*.55);let q=ell(X,y,z,5.9,1.3,-2.6,1.75,3.9,4.2)+st;q=smin(q,ell(x,y,z,0,-2.0,-6.3,7.3,5.6,4.3)+st,1.8);q=smin(q,ell(X,y,z,7.0,-4.1,-5.2,2.3,2.5,2.9)+st*1.3,1.4);d=smin(d,smax(q,y-4.3+z*.2,1.8),.3)}
  // усы и бородка
  if(z>4&&y<0&&y>-17){const s2=.09*sin(x*4.2+y*1.6);d=smin(d,ell(X,y,z,1.35,my+1.3-X*.2,8.7,2.1,.72,.95)+s2,.25);d=smin(d,ell(X,y,z,3.15,my-.35,7.7,.85,1.25,.85)+s2,.6);d=smin(d,ell(x,y,z,0,-10.7,7.5,2.0,2.0,1.6)+.1*sin(x*3.6),.8)}
  if(y>-10)return d;
  // торс с обрезанными руками, книзу сходит на нет
  let b=ell(x,y,z,0,-27.5,-1.4,11.6,18,8.2);b=smin(b,cap(X,y,z,2,-18.3,-3.2,9.6,-20.2,-3.0,5.2,4.9),4);b=smin(b,cap(X,y,z,11.6,-22,-2.8,13.2,-30.5,-1.4,4.5,4.0),2);b=smax(b,-(y+31.5+max(0,11.5-X)*1.12),1.2);b=smin(b,cap(x,y,z,0,-37,-2,0,-47,-2,5.4,5.0),2.5);
  // пиджак: отвороты, борт, жилет, пуговицы
  if(z>-2){const o=max(0,(y+35.5)*.25),v=ss(-36,-34,y)*ss(-12.5,-15,y),nt=ss(.75,.15,abs(y+21.5-(X-o)*.4))*ss(o+1.5,o+2.1,X);const lap=ss(o-.4,o+.3,X)*ss(o+3.9+(y+21)*.10,o+3.2+(y+21)*.10,X)*v*(1-nt);b-=lap*.6;b+=ss(o+.3,o-.5,X)*v*.55;if(y<-33&&y>-46)b+=ss(.6,.1,abs(x-.9))*.4*ss(-33,-36,y);if(y<-34)b=min(b,hypot(x+.9,y+37.5,z-5.6)-.62)}
  if(X>8)b+=.2*sin(y*1.0+X*.7+z*.5)*ss(8,12,X);
  // воротничок и бабочка
  const rr=hypot(x,(z+1.6)*.92);b=smin(b,max(abs(rr-6.1)-.55,abs(y+13.9+z*.12)-1.9),.4);b=min(b,smin(ell(X,y,z,2.2,-15.6,6.2,2.1,1.35,.95),ell(x,y,z,0,-15.6,6.7,.85,.95,.95),.15));
  return smin(d,b,.25)};
 NK=polygonize(f,[-19,-47,-14,19,14,14],.8)}
 const g=NK,k=H/64,s=m.n;m.set(M.SMOOTH,c);for(let i=0;i<g.n;i++)m.v(g.P[i*3]*k,(g.P[i*3+1]+49)*k,g.P[i*3+2]*k,g.N[i*3],g.N[i*3+1],g.N[i*3+2],g.P[i*3]*k,g.P[i*3+1]*k);for(let i=0;i<g.I.length;i+=3)m.tri(s+g.I[i],s+g.I[i+1],s+g.I[i+2]);m.rbox(-9*k,0,-8*k,9*k,3*k,8*k,.7*k,9);m.rbox(-7.4*k,3*k,-6.6*k,7.4*k,4.6*k,6.6*k,.6*k,9)}
// ── кости ── индексы
