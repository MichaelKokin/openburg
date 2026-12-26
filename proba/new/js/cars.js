// Машины, какие правда стояли у тротуаров Петербурга в 2018–2019: обводы — по уличным панорамам Некрасова, Литейного, Гончарной, набережной Фонтанки и площади Ломоносова.
// Без марок и шильдиков. Каждый вид собирается один раз, потом ставится копией: свой цвет, диски, мелочи и грязь. Нос — на +x, водитель слева (z<0).
import {M,hex} from './mesh.js';import {A} from './atlas.js';
const {PI,hypot,min,max,abs,sin,cos,sqrt,pow}=Math,lerp=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x;
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{const l=hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]},mid=(a,b,t=.5)=>a.map((v,i)=>lerp(v,b[i],t));
// плавная кривая y(x) без выбросов; за краями — крайние значения
const mono=(X,Y)=>{const n=X.length,d=[],g=[];for(let i=0;i<n-1;i++)d.push((Y[i+1]-Y[i])/(X[i+1]-X[i]));g[0]=d[0];g[n-1]=d[n-2];for(let i=1;i<n-1;i++)g[i]=d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]);
 return x=>{x=cl(x,X[0],X[n-1]);let i=0;while(i<n-2&&x>X[i+1])i++;const h=X[i+1]-X[i],t=(x-X[i])/h,a=t*t,b=a*t;return Y[i]*(2*b-3*a+1)+g[i]*h*(b-2*a+t)+Y[i+1]*(3*a-2*b)+g[i+1]*h*(b-a)}};
// сплайн по точкам, параметр — номер точки с дробью
const spl=P=>{const n=P.length,h=[],d=[],g=[];for(let i=0;i<n-1;i++){h.push(hypot(...P[i+1].map((v,k)=>v-P[i][k]))||1e-6);d.push(P[i+1].map((v,k)=>(v-P[i][k])/h[i]))}for(let i=0;i<n;i++)g.push(i&&i<n-1?d[i].map((v,k)=>(d[i-1][k]*h[i]+v*h[i-1])/(h[i]+h[i-1])):d[i?n-2:0]);
 return u=>{const i=cl(Math.floor(u),0,n-2),t=u-i,a=t*t,b=a*t;return P[i].map((v,k)=>v*(2*b-3*a+1)+g[i][k]*h[i]*(b-2*a+t)+P[i+1][k]*(3*a-2*b)+g[i+1][k]*h[i]*(b-a))}};
// ── набор лоскутов: нормали сглаживаются внутри группы g, одинаковые вершины склеиваются ──
class Kit{
 constructor(){this.V=[];this.F=[];this.id=0;this.pt='body'}
 part(n){this.pt=n;return this}
 // P[j][i] — точки; o: m — материал, c — цвет (число) или краска −1…−3, a, g, uv(p,i,j), skip(i,j), in — лицом внутрь, r — откуда «наружу», one — без зеркальной половины, gl — стекло
 grid(P,o){const g=o.g??'#'+this.id++,rf=o.r??[0,.7,0],nr=P.length,nc=P[0].length,mt=o.m??M.CAR;let s=0;const cells=[];
  for(let j=0;j<nr-1;j++)for(let i=0;i<nc-1;i++){if(o.skip&&o.skip(i,j))continue;const a=P[j][i],b=P[j][i+1],c=P[j+1][i+1],d=P[j+1][i],n=crs(sub(c,a),sub(d,b));s+=dot(n,sub(mid(mid(a,c),mid(b,d)),rf));cells.push([j*nc+i,j*nc+i+1,j*nc+i+nc+1,j*nc+i+nc,hypot(...sub(a,c))<=hypot(...sub(b,d))+1e-6])}
  const fl=o.flip??((s<0)!==!!o.in);
  for(const z of o.one?[1]:[1,-1]){const b0=this.V.length;for(let j=0;j<nr;j++)for(let i=0;i<nc;i++){const p=P[j][i];this.V.push({p:[p[0],p[1],p[2]*z],g,uv:o.uv?o.uv(p,i,j,z):[p[0]*.7+p[2]*.7,p[1]],m:mt,c:o.c??-1,a:mt===M.CAR?cl(p[1]/1.7,0,1):o.a??1})}
   const t=(a,b,c)=>{const q=[b0+a,b0+b,b0+c];if(fl!==(z<0))q.reverse();this.F.push({q,gl:!!o.gl,pt:this.pt})};for(const[a,b,c,d,k]of cells){if(k){t(a,b,c);t(a,c,d)}else{t(a,b,d);t(b,c,d)}}}return this}
 // тело вращения: центр c, ось d, профиль [[радиус, вдоль оси]…]
 turn(c,d,pr,n,o={},a0=0,a1=2*PI){d=unit(d);const e=unit(crs(abs(d[1])<.9?[0,1,0]:[1,0,0],d)),f=crs(d,e);return this.grid(pr.map(([r,h])=>Array.from({length:n+1},(_,i)=>{const a=a0+(a1-a0)*i/n,x=cos(a)*r,y=sin(a)*r;return[0,1,2].map(k=>c[k]+d[k]*h+e[k]*x+f[k]*y)})),{r:o.r??add(c,d,-.2),...o})}
 // мягкий брусок из 8 вершин: сиденья, ручки
 pad(x0,y0,z0,x1,y1,z1,o={}){const s=o.s??0,C=(x,y,z)=>[x+(y>y0?s:0),y,z],q=o.k??0,m=[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2],K=(x,y,z)=>{const t=y>y0?1-q:1;return C(m[0]+(x-m[0])*t,y,m[2]+(z-m[2])*t)},g=o.flat?undefined:'p'+this.id++,b={...o,g,r:m};
  this.grid([[K(x0,y0,z0),K(x1,y0,z0),K(x1,y0,z1),K(x0,y0,z1),K(x0,y0,z0)],[K(x0,y1,z0),K(x1,y1,z0),K(x1,y1,z1),K(x0,y1,z1),K(x0,y1,z0)]],b);this.grid([[K(x0,y1,z0),K(x1,y1,z0)],[K(x0,y1,z1),K(x1,y1,z1)]],b);if(o.bot)this.grid([[K(x0,y0,z0),K(x1,y0,z0)],[K(x0,y0,z1),K(x1,y0,z1)]],b);return this}
 // прут по точкам, n граней
 rod(p,r,n,o={}){return this.grid(p.map((q,i)=>{const t=unit(sub(p[min(p.length-1,i+1)],p[max(0,i-1)])),e=unit(crs(abs(t[1])<.9?[0,1,0]:[1,0,0],t)),f=crs(t,e);return Array.from({length:n+1},(_,j)=>{const a=j/n*2*PI;return add(add(q,e,cos(a)*r),f,sin(a)*r)})}),{r:mid(p[0],p[p.length-1]),...o})}
 done(){const N=new Map(),k=v=>v.g+'|'+v.p.map(x=>Math.round(x*2e3)).join();for(const f of this.F){const[a,b,c]=f.q.map(i=>this.V[i]),n=crs(sub(b.p,a.p),sub(c.p,a.p)),l=hypot(...n);if(l<1e-9){f.bad=1;continue}const e=n.map(v=>v/l);for(const[u,v,w]of[[a,b,c],[b,c,a],[c,a,b]]){const p=unit(sub(v.p,u.p)),q=unit(sub(w.p,u.p)),t=Math.acos(cl(dot(p,q),-1,1)),K=k(u);let o=N.get(K);if(!o)N.set(K,o=[0,0,0]);for(let i=0;i<3;i++)o[i]+=e[i]*t}}
  const T={};for(const f of this.F){if(f.bad)continue;const o=T[f.pt]??={v:[],k:new Map(),i:[],gi:[]};for(const i of f.q){const v=this.V[i],n=unit(N.get(k(v))),K=v.p.map(x=>Math.round(x*2e3)).join()+n.map(x=>Math.round(x*60)).join()+v.uv.map(x=>Math.round(x*500)).join()+v.m+'_'+v.c+'_'+v.a.toFixed(2);let j=o.k.get(K);if(j===undefined){o.k.set(K,j=o.v.length);o.v.push({p:v.p,n,uv:v.uv,m:v.m,c:v.c,a:v.a})}(f.gl?o.gi:o.i).push(j)}}
  for(const n in T)delete T[n].k;return T}}
// ── обшивка: пояс вокруг всего кузова (половина, вторая — зеркало). Ряды снизу вверх, столбцы от середины носа до середины кормы, арки — вырез по окружности ──
function shell(S){const{XF,XR,ax,wy,ra,rg}=S,sx=x=>1+4*(XF-x)/(XF-XR),nr=S.y.length,xs=S.sx.map(sx),st=[...S.sf,...xs,...S.sr.map(f=>6-f)],Y=S.y.map(r=>mono(st,r)),W=S.w.map(r=>typeof r==='number'?()=>r:mono([1,...xs,5],r)),C=[];
 for(const f of S.F)C.push({f,e:1,s:f});const na=S.na??10,ar=(wx,w)=>{for(let i=0;i<=na;i++)C.push({wx,w,t:i/na,x:wx+(S.aw??.42)*(1-2*i/na)})};for(const x of S.E0??[])C.push({x});ar(ax[0],0);for(const x of S.D)C.push({x});ar(ax[1],1);for(const x of S.E??[])C.push({x});for(const f of S.B)C.push({f,e:-1,s:6-f});
 for(const c of C){c.s??=sx(c.x);c.p=[];for(let r=0;r<nr;r++){
   if(c.f!==undefined){const F=c.e>0,xc=F?XF:XR,q=F?S.nf:S.nr,f=cl(c.f+(S.sk?S.sk(c,r):0));c.p.push([xc+((F?S.xf:S.xr)[r]-xc)*pow(max(0,1-pow(f,q)),1/q),Y[r](c.s),W[r](c.s)*f])}
   // арка: у каждого ряда свои углы, чтобы кромка пришла ровно к порогу; ширина — по настоящей высоте точки
   else if(c.t!==undefined){const zy=(s,y)=>{let i=0;while(i<nr-2&&y>Y[i+1](s))i++;const a=Y[i](s),b=Y[i+1](s);return lerp(W[i](s),W[i+1](s),cl((y-a)/(b-a)))},P=R=>{const t0=Math.asin(cl((Y[R===ra?0:1](c.s)-wy)/R,-1,1)),t=lerp(t0,PI-t0,c.t);return[c.wx+R*cos(t),wy+R*sin(t),cl(sin(t)*1.6)]},q0=P(ra),q1=P(ra+rg),fl=S.fl??.008;
    if(r===0)c.p.push([q0[0],q0[1],zy(c.s,q0[1])+fl*q0[2]]);else if(r===1)c.p.push([q1[0],q1[1],zy(c.s,q1[1])+fl*.8*q1[2]]);else{const x=lerp(q1[0],c.x,pow((r-1)/(nr-2),.6)),s=sx(x),y7=Y[nr-1](s),y=q1[1]+(y7-q1[1])*(Y[r](s)-Y[1](s))/(y7-Y[1](s));c.p.push([x,y,zy(s,y)+(r===2?fl*.3*q1[2]:0)])}}
   else c.p.push([c.x,Y[r](c.s),W[r](c.s)])}}
 const n=C.length,G=Array.from({length:nr},(_,r)=>C.map(c=>c.p[r])),top=G[nr-1];
 const at=x=>{let b=0;for(let i=0;i<n;i++)if(C[i].f===undefined&&abs(top[i][0]-x)<abs(top[b][0]-x)||C[b].f!==undefined)b=i;return b};
 // точка на борту по длине и высоте — для ручек, молдингов, шашечек
 const side=(x,y)=>{for(let i=0;i<n-1;i++){if(C[i].f!==undefined&&C[i+1].f!==undefined)continue;for(let r=0;r<nr-1;r++){const a=G[r][i],b=G[r][i+1],c=G[r+1][i],d=G[r+1][i+1];const u0=(a[0]-x)/((a[0]-b[0])||1e-9),u1=(c[0]-x)/((c[0]-d[0])||1e-9);let u=(u0+u1)/2,v=0;for(let q=0;q<3;q++){const yl=lerp(a[1],b[1],u),yh=lerp(c[1],d[1],u);v=(y-yl)/((yh-yl)||1e-9);const xl=lerp(a[0],c[0],v),xh=lerp(b[0],d[0],v);u=(xl-x)/((xl-xh)||1e-9)}if(u>-.001&&u<1.001&&v>-.001&&v<1.001)return[x,y,lerp(lerp(a[2],b[2],u),lerp(c[2],d[2],u),v)]}}return[x,y,W[3](sx(x))]};
 return{S,C,G,top,n,nr,Y,W,sx,at,side,sub:(c0,c1,r0,r1)=>G.slice(r0,r1+1).map(r=>r.slice(c0,c1+1))}}
// лоскут между четырьмя кромками (капот, багажник): a — нос, b — лобовое, l — ось, e — крыло
const coons=(a,b,l,e)=>l.map((_,j)=>{const v=j/(l.length-1);return a.map((_,i)=>{const u=i/(a.length-1);return[0,1,2].map(k=>lerp(a[i][k],b[i][k],v)+lerp(l[j][k],e[j][k],u)-lerp(lerp(a[0][k],a[a.length-1][k],u),lerp(b[0][k],b[b.length-1][k],u),v))})});
// ниша в обшивке: стенки внутрь на d, дно, по желанию стекло вровень с кузовом; md — ниша через середину, без внутренней стенки
function niche(k,Q,d,o={}){const nr=Q.length,nc=Q[0].length,ce=Q.flat().reduce((a,p)=>add(a,p),[0,0,0]).map(v=>v/nr/nc);if(o.md)ce[2]=0;const B=Q.map(r=>r.map(p=>add(add(p,sub(ce,p),o.sh??.08),d))),w={m:o.wm??o.m??M.LEATHER,c:o.wc??o.c??0x0c0d0e,a:o.wa??o.a??1,r:add(ce,d,.5),in:1};
 k.grid(B,{m:o.m??M.LEATHER,c:o.c??0x0c0d0e,a:o.a??1,r:add(ce,d,3),uv:o.uv});k.grid([Q[0],B[0]],w);k.grid([Q[nr-1],B[nr-1]],w);if(!o.md)k.grid([Q.map(r=>r[0]),B.map(r=>r[0])],w);k.grid([Q.map(r=>r[nc-1]),B.map(r=>r[nc-1])],w);
 if(o.gl)k.grid(Q,{m:M.GLASS,c:0xe6ecf0,a:.45,gl:1,g:'gl',r:add(ce,d)});return B}
// точка на лоскуте в долях
const onQ=(Q,u,v)=>{const X=u*(Q[0].length-1),Y=v*(Q.length-1),i=min(Q[0].length-2,X|0),j=min(Q.length-2,Y|0);return mid(mid(Q[j][i],Q[j][i+1],X-i),mid(Q[j+1][i],Q[j+1][i+1],X-i),Y-j)};
// ── кузов по обводам S ──
function body(S){const k=new Kit(),H=shell(S),{G,top,n,nr,C}=H,iA=H.at(S.A),iD=H.at(S.d0),iT=H.at(S.tip),iC=S.ic?n-1-S.ic:H.at(S.cb),yb=x=>H.Y[nr-1](H.sx(x)),zb=x=>H.W[nr-1](H.sx(x)),[,xB,eR,yS]=S.door,xF=S.ax[0]+S.ra;
 // щели рисует шейдер по uv: целые u — кромки дверей и крышки багажника, v=0 — низ дверей, v=1 — капот и крышка, v=.5 — бампер
 const V=(x,y)=>(y-yS)/(yb(x)-yS),U=(x,y,s=1)=>{const x0=S.eF?S.ax[0]-sqrt(max(S.eF*S.eF,pow(S.ra+.055,2)-pow(y-S.wy,2))):S.door[0],e=S.ax[1]+sqrt(max(eR*eR,pow(S.ra+.055,2)-pow(y-S.wy,2)));return S.plain&&s<0&&x<xB?1.5:x>S.A?-.5-.75*(x-S.A)/(xF-S.A):x>x0?-.5*(x-x0)/(S.A-x0):x>xB?(x0-x)/(x0-xB):x>e?1+(xB-x)/(xB-e):2+.5*min(1.1,(e-x)/max(.05,e-S.cb))};
 const vR=(c,j)=>{const q=c.e<0&&c.f<.8?lerp(S.rs??3.2,4,cl((c.f-.55)/.25)):4;return j<1?-.1:j===nr-1&&c.e<0&&!S.deck?.97:j<q?.5*(j-1)/(q-1):.5+.5*(j-q)/(nr-1-q)};
 const uvB=c0=>(p,i,j,s)=>{const c=C[i+c0];if(S.plain&&c.e<0)return[s<0?1.5:2.3+.1*c.f,s<0?V(p[0],p[1]):.3+.05*j];if(c.f!==undefined)return[c.e>0?-1.45-.55*(1-c.f):c.f>S.fg?2.75+.25*(1-c.f)/(1-S.fg):3+.4*(S.fg-c.f)/S.fg,vR(c,j)];const u=U(p[0],p[1],s);return[u,u<-1.2||c.w&&c.x<S.ax[1]-.25?vR(c,j):V(p[0],p[1])]};
 const inH=(i,j)=>(S.holes??[]).some(([a,b,c,d])=>i>=a&&i<b&&j>=c&&j<d),clad=S.clad??(()=>0),cm={m:M.LEATHER,c:S.cc??0x1d1e20,g:'c'};
 const skid=(i,j)=>S.skid&&j<1&&(i<S.skid||i>=n-1-S.skid);k.grid(G,{g:'b',uv:uvB(0),skip:(i,j)=>inH(i,j)||clad(i,j,C)});if(S.clad)k.grid(G,{...cm,skip:(i,j)=>inH(i,j)||!clad(i,j,C)||skid(i,j)});if(S.skid)k.grid(G,{m:M.METAL,c:0x8f9396,g:'c',skip:(i,j)=>!skid(i,j)});
 // арки: кромка и подкрылок
 for(const w of[0,1]){const c=C.filter(c=>c.w===w),e=c.map(c=>c.p[0]),wx=S.ax[w],b=S.lip??0,i1=e.map(p=>[wx+(p[0]-wx)*.965,S.wy+(p[1]-S.wy)*.965,p[2]-.022]);k.grid([e,i1],{...(b?{...cm,g:'lp'}:{g:'b',uv:()=>[.5,-.2]}),r:[wx,S.wy,.8],in:1});k.grid([i1,i1.map(p=>[p[0],p[1],.5])],{m:M.SMOOTH,c:0x0b0b0c,r:[wx,S.wy,.6],in:1})}
 // капот и крышка багажника
 const jf=S.jf,jr=n-1-(S.jr??2),cA=top[iA],cC=top[iC],row=(xc,yc,e,m)=>Array.from({length:m+1},(_,i)=>{const w=i/m;return[lerp(xc,e[0],w*w),lerp(yc,e[1],w*w),e[2]*w]}),lid=(a,e,b,ct,u)=>{const f=spl([[a[0][0],a[0][1]],...ct,[b[0][0],b[0][1]]]),l=e.map((_,j)=>{const q=f(j/(e.length-1)*(ct.length+1));return[q[0],q[1],0]}),P=coons(a,b,l,e),w=a.length-1;k.grid(P,{g:'b',c:-12,uv:(p,i,j)=>[u,1+.2*min(w-i,j)]});return P};
 const hood=lid(top.slice(0,jf+1),top.slice(jf,iA+1),row(...S.cow,cA,jf),S.hood,-.6),deck=S.deck&&lid(top.slice(jr).reverse(),top.slice(iC,jr+1).reverse(),row(...S.bas,cC,n-1-jr),S.deck,2.55);
 // рёбра от лобового до заднего стекла: ось и кромка крыши
 const zs=(x,y)=>{const h=max(0,y-yb(x));return zb(x)-S.kz*h-S.kc*h*h},cs=spl(S.cl),rs=spl([cA.slice(0,2),...S.rl,cC.slice(0,2)]),us=S.u.map(u=>{if(u<100)return u;const x=u-200;let a=1,b=S.cl.length-1;for(let i=0;i<30;i++){const m=(a+b)/2;rs(m)[0]>x?a=m:b=m}return a}),N=us.length,rb=us.map((u,i)=>{const c=cs(u),r=rs(u);return{c,r:i?i<N-1?[r[0],r[1],zs(r[0],r[1])]:cC:cA}}),at=(q,w)=>[lerp(q.c[0],q.r[0],w*w),lerp(q.c[1],q.r[1],pow(w,2.6)),q.r[2]*w];
 const rib=(a,b,w)=>rb.slice(a,b+1).map(q=>w.map(t=>at(q,t))),[i1,i2]=S.ir,wf=S.wf??[.90,.95],wr=S.wr??[.80,.88],rU=p=>[.5+p[0]*.1,2+p[2]*.1],rf={g:'b',c:-2,uv:rU},wa=[0,.42,.76,.95,1];
 k.grid(rib(i1,i2,wa),rf);k.grid(rib(0,i1,[wf[1],1]),rf);const blk={m:M.GLOSS,c:0x08090a,g:'k'},gl={m:M.GLASS,gl:1,g:'g'};k.grid(rib(0,i1,wf),blk);k.grid(rib(0,i1,[0,.42,.76,wf[0]]),{...gl,c:0xc9d6d2,a:.45});
 if(S.blind)k.grid(rib(i2,N-1,wa),{...rf,c:-1});else{k.grid(rib(i2,N-1,[wr[1],1]),{...rf,c:-1});k.grid(rib(i2,N-1,wr),blk);k.grid(rib(i2,N-1,[0,.42,.7,wr[0]]),{...gl,c:-4})}
 if(!S.deck){const e=top.slice(iC),q=rb[N-1];k.grid([e,e.map(p=>at(q,p[2]/cC[2]))],{g:'b',uv:rU})}
 // боковина: стойки, резинка, стёкла
 const t0=S.dl.length+1,DL=rb.map((q,i)=>i===0?top[iD]:i<t0?[...S.dl[i-1],zs(...S.dl[i-1])]:top[iT+i-t0]);if(N-1-t0!==iC-iT)throw new Error('рёбра и столбцы: '+(N-1-t0)+' '+(iC-iT));
 k.grid([rb.map(q=>q.r),DL],{g:'b',uv:S.plain?(p,i,j,s)=>[p[0]<S.XR&&s>0?2.3:U(p[0],yb(p[0]),s),j?1:1.045]:()=>[.5,2]});
 const D=DL.slice(0,t0+1),ce=[mid(D[0],D[t0])[0],yb(0)+.1],D2=D.map((p,i)=>{const a=D[max(0,i-1)],b=D[min(t0,i+1)],t=unit([b[0]-a[0],b[1]-a[1],0]);let q=[-t[1],t[0]];if((ce[0]-p[0])*q[0]+(ce[1]-p[1])*q[1]<0)q=[-q[0],-q[1]];const e=i&&i<t0?.014:.004,x=p[0]+q[0]*e,y=p[1]+q[1]*e;return[x,max(y,yb(x)+.006),zs(x,y)-.009]}),rub={m:S.chr?M.CHROME:M.LEATHER,c:S.chr?0xb8bcbf:0x0a0b0c,g:'r'},sl=S.sail??1;
 k.grid([D,D2],rub);const bt=top.slice(iD,iT+1);k.grid([bt,bt.map(p=>[p[0],p[1]+.007,p[2]-.013])],rub);
 const B2=D2.map(p=>[p[0],yb(p[0])+.006,zs(p[0],yb(p[0]))-.011]);k.grid([D2,B2],{...gl,c:0xc3cfcb,a:.5,skip:i=>i<sl});if(sl)k.grid([D2.slice(0,sl+1),B2.slice(0,sl+1)],blk);
 const yD=x=>{for(let i=0;i<t0;i++)if(x<=D[i][0]&&x>=D[i+1][0])return lerp(D[i][1],D[i+1][1],(D[i][0]-x)/(D[i][0]-D[i+1][0]));return yb(x)};
 for(const[x,w,s=0,c]of S.post)k.grid([[x+w,x-w].map(q=>[q,yb(q),zs(q,yb(q))-.002]),[x+w*.9+s,x-w*.9+s].map(q=>[q,yD(q),zs(q,yD(q))-.002])],c?{c:-1,uv:()=>[.5,2]}:{...blk,g:undefined});
 // изнанка стоек, обивка дверей, пол
 const dk={m:M.CAR,uv:()=>[-9,0],c:0x191a1c},xe=S.back??S.cb+.25;k.grid([rb.map(q=>[q.r[0],q.r[1]-.02,q.r[2]-.035]),DL.map(p=>[p[0],p[1],p[2]-.03])],{...dk,c:0x4c4d4c,in:1,skip:i=>i>=N-2||rb[i][0]<xe});
 const xD=[S.A-.02,xB,xe];k.grid([xD.map(x=>[x,yb(x)-.005,zs(x,yb(x))-.045]),xD.map(x=>[x,S.fl0??.4,zs(x,yb(x))-.07])],{...dk,in:1});k.grid([[[S.A,S.fl0??.36,0],[S.A,S.fl0??.36,.74]],[[xe,S.fl0??.36,0],[xe,S.fl0??.36,.74]]],{...dk,r:[0,0,0]});
 return{k,H,S,hood,deck,rb,at,zs,yb,zb,iA,iC,iT,iD,N,G,top,n,nr,C,dk,D,yD,rib}}
// ── обводы: y — высоты рядов по станциям (нос f 0…1, борт по x, корма f 1…0), xf/xr — нос и корма каждого ряда, w — полуширина, cl/rl — ось и кромка крыши, dl — верх окон ──
const SED={clad:(i,j,C)=>j<1&&C[i+1].e<0&&C[i+1].f<.8,XF:1.80,XR:-1.71,ax:[1.35,-1.22],wy:.31,ra:.352,rg:.05,nf:2.3,nr:2.6,A:.93,d0:.80,tip:-1.136,cb:-1.556,jf:5,fg:.62,door:[.86,-.10,.24,.29],
 F:[0,.25,.47,.60,.75,.88,.95,.988],D:[.80,.40,.0,-.42],B:[.988,.95,.86,.74,.56,.3,0],
 sf:[0,.35,.6,.85,1],sx:[1.35,.93,-.1,-.85,-1.22],sr:[1,.85,.6,.35,0],
 y:[[.185,.185,.19,.195,.20,.20,.20,.20,.20,.20,.215,.22,.23,.235,.235],
  [.255,.255,.26,.28,.30,.30,.30,.30,.30,.30,.31,.32,.33,.34,.34],
  [.40,.395,.385,.40,.42,.42,.42,.42,.42,.43,.44,.45,.45,.46,.46],
  [.53,.53,.53,.54,.545,.545,.545,.55,.555,.56,.57,.58,.58,.58,.58],
  [.62,.617,.625,.655,.72,.67,.665,.67,.68,.71,.83,.765,.745,.74,.735],
  [.66,.66,.69,.74,.775,.78,.785,.80,.82,.835,.89,.86,.85,.84,.84],
  [.705,.708,.745,.81,.842,.86,.872,.89,.92,.94,.965,.965,.95,.94,.935],
  [.755,.76,.79,.838,.872,.905,.925,.945,.975,.993,1.025,1.03,1.03,1.035,1.035]],
 xf:[2.11,2.165,2.19,2.20,2.17,2.15,2.125,2.07],xr:[-2.10,-2.155,-2.185,-2.20,-2.155,-2.15,-2.135,-2.08],
 w:[.815,.845,.845,.852,.858,.858,[.79,.825,.836,.838,.836,.83,.80],[.70,.745,.785,.80,.795,.775,.70]],
 cow:[1.20,.946],bas:[-1.60,1.052],hood:[[1.86,.848],[1.5,.912]],deck:[[-1.95,1.060],[-1.78,1.058]],kz:.46,kc:.10,
 cl:[[1.13,.955],[.76,1.21],[.38,1.422],[-.15,1.470],[-.66,1.443],[-.95,1.368],[-1.30,1.205],[-1.63,1.045]],
 rl:[[.62,1.175],[.24,1.372],[-.18,1.422],[-.60,1.396],[-.91,1.318],[-1.24,1.17]],
 u:[0,.5,1,1.5,2,2.5,3,3.5,4,4.5,5,5.5,5.9,6.25,6.55,6.8,7],ir:[4,10],
 dl:[[.63,1.078],[.43,1.212],[.23,1.305],[.02,1.352],[-.18,1.368],[-.38,1.364],[-.57,1.342],[-.74,1.292],[-.91,1.20],[-1.04,1.095]],
 post:[[-.10,.045,-.02],[-.86,.016]]};
const HAT={clad:(i,j,C)=>j<1&&C[i+1].e<0&&C[i+1].f<.8,XF:1.72,XR:-1.715,ax:[1.27,-1.27],wy:.31,ra:.352,rg:.05,nf:2.3,nr:2.9,A:.85,d0:.73,tip:-1.522,cb:-1.74,ic:5,jf:5,fg:.72,rs:3,door:[.79,-.06,.27,.29],
 F:[0,.25,.47,.60,.75,.88,.95,.988],D:[.73,.36,-.02,-.44],B:[.988,.95,.86,.72,.5,.25,0],
 sf:[0,.35,.6,.85,1],sx:[1.27,.85,-.1,-.85,-1.27],sr:[1,.85,.6,.35,0],
 y:[[.185,.185,.19,.195,.20,.20,.20,.20,.20,.20,.22,.23,.24,.245,.245],
  [.255,.255,.26,.28,.30,.30,.30,.30,.30,.30,.31,.32,.34,.35,.35],
  [.40,.395,.385,.40,.42,.42,.42,.42,.43,.44,.45,.46,.47,.47,.47],
  [.53,.53,.53,.54,.55,.55,.55,.555,.565,.575,.585,.59,.60,.60,.60],
  [.625,.622,.63,.665,.75,.685,.68,.69,.71,.74,.82,.76,.75,.745,.74],
  [.67,.67,.70,.755,.81,.80,.81,.83,.855,.875,.91,.88,.87,.865,.86],
  [.715,.72,.76,.835,.875,.885,.90,.925,.955,.98,1.01,.99,.97,.965,.96],
  [.77,.775,.805,.86,.897,.925,.945,.975,1.01,1.035,1.075,1.08,1.07,1.06,1.055]],
 xf:[2.02,2.07,2.095,2.10,2.07,2.05,2.02,1.96],xr:[-1.98,-2.035,-2.065,-2.07,-2.035,-2.02,-2.0,-1.965],
 w:[.805,.835,.835,.842,.848,.85,[.78,.815,.828,.832,.832,.828,.805],[.69,.735,.775,.792,.79,.78,.72]],
 cow:[1.13,.968],hood:[[1.78,.87],[1.42,.935]],kz:.44,kc:.10,
 cl:[[1.05,.978],[.69,1.235],[.33,1.432],[-.2,1.485],[-.75,1.475],[-1.25,1.425],[-1.46,1.385],[-1.71,1.23],[-1.94,1.075]],
 rl:[[.54,1.20],[.19,1.385],[-.22,1.437],[-.75,1.425],[-1.22,1.375],[-1.42,1.325],[-1.63,1.20]],
 u:[0,.5,1,1.5,2,2.5,3,3.5,4,4.5,5,5.5,6,6.6,7.1,7.6,8],ir:[4,12],
 dl:[[.56,1.095],[.37,1.225],[.17,1.318],[-.04,1.365],[-.27,1.382],[-.52,1.38],[-.76,1.367],[-.98,1.34],[-1.17,1.295],[-1.31,1.235],[-1.42,1.16]],
 post:[[-.06,.045,-.02],[-1.03,.02]]};
const SUV={XF:1.80,XR:-1.82,ax:[1.30,-1.32],wy:.345,ra:.395,rg:.055,aw:.47,nf:2.5,nr:3,A:.83,d0:.70,tip:-1.602,cb:-1.84,ic:5,jf:5,fg:.72,rs:3,door:[.77,-.08,.28,.40],
 F:[0,.25,.47,.60,.75,.88,.95,.988],D:[.70,.33,-.05,-.45],B:[.988,.95,.86,.72,.5,.25,0],clad:(i,j)=>j<1,lip:1,skid:2,
 sf:[0,.35,.6,.85,1],sx:[1.30,.83,-.1,-.85,-1.32],sr:[1,.85,.6,.35,0],
 y:[[.27,.27,.275,.285,.29,.29,.29,.29,.29,.29,.30,.31,.32,.33,.33],
  [.36,.36,.37,.385,.40,.41,.41,.41,.41,.41,.42,.43,.44,.45,.45],
  [.50,.50,.50,.51,.52,.53,.53,.53,.53,.54,.55,.56,.56,.56,.56],
  [.62,.62,.62,.625,.63,.64,.64,.645,.65,.66,.67,.68,.68,.68,.68],
  [.72,.715,.72,.75,.80,.77,.765,.77,.78,.80,.86,.84,.82,.815,.81],
  [.80,.80,.81,.845,.87,.88,.885,.895,.91,.93,.98,.97,.96,.955,.95],
  [.865,.87,.885,.925,.955,.975,.985,1.0,1.02,1.04,1.08,1.08,1.07,1.065,1.06],
  [.925,.93,.945,.975,1.00,1.035,1.055,1.07,1.09,1.11,1.14,1.14,1.135,1.13,1.13]],
 xf:[2.06,2.11,2.13,2.125,2.10,2.085,2.07,2.03],xr:[-2.08,-2.13,-2.16,-2.165,-2.12,-2.105,-2.09,-2.06],
 w:[.845,.895,.885,.885,.89,.89,[.83,.865,.872,.875,.872,.868,.845],[.74,.79,.825,.838,.832,.82,.755]],
 cow:[1.10,1.078],hood:[[1.85,1.005],[1.45,1.055]],kz:.34,kc:.10,
 cl:[[1.03,1.088],[.70,1.345],[.36,1.565],[-.2,1.63],[-.85,1.625],[-1.45,1.585],[-1.64,1.545],[-1.85,1.34],[-2.03,1.145]],
 rl:[[.52,1.325],[.20,1.515],[-.25,1.565],[-.85,1.56],[-1.40,1.525],[-1.61,1.46],[-1.80,1.30]],
 u:[0,.5,1,1.5,2,2.5,3,3.5,4,4.5,5,5.5,6,6.6,7.1,7.6,8],ir:[4,12],
 dl:[[.54,1.215],[.35,1.352],[.16,1.445],[-.05,1.488],[-.28,1.508],[-.55,1.512],[-.82,1.506],[-1.08,1.492],[-1.30,1.462],[-1.46,1.40],[-1.55,1.28]],
 post:[[-.07,.05,-.02],[-1.10,.03,0,1]]};
// «шестёрка»: коробка с ровным поясом
const VAZ={XF:1.90,XR:-1.92,ax:[1.30,-1.124],wy:.297,ra:.335,rg:.04,aw:.385,nf:7,nr:7,A:.915,d0:.80,tip:-.970,cb:-1.355,jf:5,jr:4,fg:.76,rs:3,door:[.86,-.03,.27,.285],fl:.006,chr:1,sail:0,
 F:[0,.2,.42,.62,.80,.93,.985],E0:[1.87],D:[.80,.40,.0,-.40],E:[-1.89],B:[.985,.93,.76,.50,.26,0],
 sf:[0,.4,.7,.93,1],sx:[1.30,.915,-.1,-.85,-1.124],sr:[1,.93,.7,.4,0],
 y:[[.27,.27,.27,.26,.23,.21,.21,.21,.21,.21,.25,.27,.28,.28,.28],
  [.33,.33,.33,.32,.30,.29,.29,.29,.29,.30,.33,.34,.35,.35,.35],
  [.43,.43,.43,.43,.43,.43,.43,.43,.43,.43,.44,.45,.45,.45,.45],
  [.535,.535,.535,.54,.55,.56,.56,.56,.56,.56,.57,.585,.59,.59,.59],
  [.64,.64,.64,.645,.65,.66,.66,.66,.67,.67,.67,.675,.68,.68,.68],
  [.745,.745,.745,.75,.755,.765,.775,.78,.785,.785,.775,.765,.765,.765,.765],
  [.785,.785,.785,.80,.812,.836,.85,.865,.872,.872,.862,.857,.857,.857,.857],
  [.80,.80,.80,.818,.832,.862,.885,.905,.915,.915,.897,.887,.887,.887,.887]],
 xf:[1.95,1.965,1.975,1.985,1.985,1.985,1.985,1.965],xr:[-1.96,-1.98,-1.995,-2.0,-2.0,-2.0,-1.995,-1.975],
 w:[.765,.785,.798,.803,.803,.800,.806,[.695,.715,.735,.748,.75,.745,.705]],
 cow:[1.03,.905],bas:[-1.30,.932],hood:[[1.66,.843],[1.34,.884]],deck:[[-1.80,.915],[-1.5,.930]],kz:.22,kc:.16,
 cl:[[.985,.915],[.70,1.155],[.43,1.365],[-.05,1.435],[-.60,1.425],[-.84,1.385],[-1.06,1.16],[-1.285,.935]],
 rl:[[.66,1.135],[.385,1.335],[-.05,1.385],[-.58,1.375],[-.80,1.335],[-1.03,1.13]],
 u:[0,.5,1,1.5,2,2.4,2.8,3.2,3.6,4,4.5,5,5.4,5.8,6.2,6.6,7],ir:[4,11],wf:[.93,.955],wr:[.87,.91],
 dl:[[.70,1.02],[.585,1.138],[.465,1.245],[.34,1.30],[.19,1.322],[.03,1.332],[-.16,1.336],[-.37,1.333],[-.56,1.322],[-.73,1.28]],
 post:[[-.03,.034,-.01,1],[.47,.010],[-.70,.010]]};
// цельнометаллический фургон: короткий покатый капот, большое лобовое, глухой борт
const VAN={XF:2.30,XR:-2.50,ax:[1.63,-1.27],wy:.345,ra:.40,rg:.05,aw:.47,nf:2.8,nr:7,A:1.818,d0:1.536,tip:.75,cb:-2.5,ic:3,jf:4,fg:.5,rs:1,door:[1.2,.66,.92,.46],eF:.10,plain:1,fl:.012,back:.52,fl0:.55,blind:1,cc:0x5b5e61,
 F:[0,.25,.48,.62,.80,.90,.975],D:[.75,.35,-.05,-.45],E:[-2.10,-2.455],B:[.985,.95,.90,.66,.35,0],clad:(i,j,C)=>j<3&&C[i].e>0||j<1&&C[i].w===0&&C[i+1].w===0,
 sf:[0,.4,.7,.93,1],sx:[1.63,1.16,.35,-.8,-1.27,-2.1],sr:[1,.93,.7,.4,0],
 y:[[.36,.36,.36,.36,.36,.36,.36,.36,.36,.36,.38,.40,.42,.42,.42,.42],
  [.45,.45,.45,.45,.46,.47,.47,.47,.47,.47,.48,.50,.50,.50,.50,.50],
  [.57,.57,.57,.575,.58,.60,.60,.60,.60,.60,.60,.62,.62,.62,.62,.62],
  [.70,.70,.70,.70,.70,.74,.74,.74,.74,.74,.74,.76,.76,.76,.76,.76],
  [.735,.735,.735,.74,.75,.86,.86,.86,.86,.86,.86,.88,.88,.88,.88,.88],
  [.82,.82,.82,.83,.85,.97,.98,.98,.98,.98,.98,1.0,1.0,1.0,1.0,1.0],
  [.905,.905,.905,.92,.95,1.07,1.10,1.10,1.10,1.10,1.10,1.12,1.12,1.12,1.12,1.12],
  [.94,.94,.945,.965,1.0,1.165,1.20,1.215,1.22,1.22,1.225,1.23,1.23,1.23,1.23,1.23]],
 xf:[2.58,2.635,2.65,2.62,2.585,2.57,2.55,2.51],xr:[-2.60,-2.62,-2.63,-2.635,-2.635,-2.635,-2.635,-2.635],
 w:[.93,.955,.965,.968,.965,.965,[.90,.95,.962,.963,.963,.963,.963,.955],[.80,.88,.945,.955,.955,.955,.955,.94]],
 cow:[2.10,1.215],hood:[[2.40,1.035],[2.25,1.13]],kz:.10,kc:.06,
 cl:[[2.03,1.235],[1.66,1.62],[1.32,1.945],[.95,2.065],[.1,2.125],[-1.2,2.135],[-2.44,2.12],[-2.625,2.05],[-2.645,1.65],[-2.65,1.25]],
 rl:[[1.49,1.60],[1.17,1.90],[.88,1.985],[.1,2.03],[-1.2,2.04],[-2.44,2.025],[-2.585,1.965],[-2.615,1.60]],
 u:[0,.5,1,1.5,2,200.86,200.72,200.35,199.95,199.55,199.2,199.106,199.012,198.918,198.824,198.73,198.636,198.542,198.448,198.354,198.26,197.9,197.545,7,8,9],ir:[4,23],
 dl:[[1.39,1.39],[1.27,1.56],[1.145,1.725],[.99,1.835],[.80,1.865]],post:[[1.22,.013]]};
// ── начинка: фары, фонари, решётка, салон, зеркала ──
const INN=()=>[-9,0],RUB={m:M.LEATHER,c:0x101112},CHR={m:M.CHROME,c:0xd6dadd};
// фара: ниша, на дне — картинка n с отражателями, сверху стекло; cup — где горит у едущей
const span=(Q,j=Q.length>>1)=>{const L=[0];for(let i=1;i<Q[0].length;i++)L.push(L[i-1]+hypot(...sub(Q[j][i],Q[j][i-1])));return L.map(v=>v/L[L.length-1])};
function lampF(b,h,o={}){const{k,H}=b,Q=H.sub(h[0],h[1],h[2],h[3]),L=span(Q),B=niche(k,Q,[-.045,0,-.018],{m:M.ATLAS,c:-20-(o.pic??7),sh:.10,gl:1,wm:M.GLOSS,wc:-5,uv:(p,i,j)=>[L[i],1-j/(Q.length-1)]}),ax=o.ax??[1,.02,.22];
 k.part('lit');for(const[u,v,r]of o.cup??[[.30,.52,.05],[.63,.52,.045]])k.turn(add(onQ(B,u,v),ax,.014),ax,[[0,.004],[r*.8,0]],7,{m:M.EMIT,c:0xfff0cc,a:1,r:onQ(B,u,v)});k.part('body')}
// фонарь: тёмный ободок и стекло с рисунком секций (картинка n); w(i,j) — какие клетки горят у едущей машины
function lampR(b,h,n,w){const{k,H}=b,Q=H.sub(h[0],h[1],h[2],h[3]),nr=Q.length-1,nc=Q[0].length-1,ce=Q.flat().reduce((a,p)=>add(a,p),[0,0,0]).map(v=>v/(nr+1)/(nc+1)),nm=p=>unit([p[0]-ce[0]*.8,0,p[2]-.35]),q=Q.map((r,j)=>r.map((p,i)=>add(add(p,sub(ce,p),i===0||i===nc||j===0||j===nr?.035:0),nm(p),.004)));
 const rim=(a,c)=>k.grid([a,c],{...RUB,g:'rm'});rim(Q[0],q[0]);rim(Q[nr],q[nr]);rim(Q.map(r=>r[0]),q.map(r=>r[0]));rim(Q.map(r=>r[nc]),q.map(r=>r[nc]));
 const L=span(q,nr>>1);k.grid(q,{m:M.CARPIC,c:-20-n,g:'lr',uv:(p,i,j)=>[L[i],1-j/nr]});
 k.part('lit').grid(q.map(r=>r.map(p=>add(p,nm(p),.002))),{m:M.EMIT,c:0xff2010,a:.42,skip:(i,j)=>!w(i,j),g:'lt'}).part('body')}
// проём с решёткой: дно и планки по форме носа
function grille(b,h,o={}){const{k,H}=b,Q=H.sub(h[0],h[1],h[2],h[3]),nc=Q[0].length,n=o.n??3,l=(v,dx)=>Array.from({length:nc},(_,i)=>add(onQ(Q,i/(nc-1),v),[dx,0,0]));niche(k,Q,[-(o.d??.035),0,0],{md:1,sh:.02,c:o.c??0x0a0b0c});
 for(let j=0;j<n;j++){const v=(j+1)/(n+1),t=o.t??.10;k.grid([l(v-t,-.014),l(v-t*.3,-.004),l(v+t*.8,-.012)],{m:o.bm??M.GLOSS,c:o.bc??0x15171a,g:'gr'+j+h[2]})}
 if(o.chr)k.grid([l(.93,.003),l(1.04,.006),l(1.13,-.002)],{...CHR,g:'gc'+h[2]})}
// туманка: чёрная пластмассовая вставка с круглой фарой — картинкой поверх бампера
function fog(b,h){const{k,H}=b,Q=H.sub(...h),c=onQ(Q,.5,.5),P=[[.06,.02,.97],[.94,.26,.93]].map(([v,u0,u1])=>[u0,.5,u1].map(u=>{const p=onQ(Q,u,v);return add(p,unit([p[0]-c[0]*.8,0,p[2]-.35]),.004)}));k.grid(P,{m:M.CARPIC,c:-29,g:'fg',uv:(p,i,j)=>[[0,.5,1][i],1-j]})}
// номер: рамка и пластина; картинку подставит копия
const plate=(k,x,y,s,tl=0,z0=0)=>{const w=.26,h=.056,q=(z,v,e)=>[x+s*(e-tl*v*h),y+v*h,z+z0];k.grid([[q(-w-.012,-1.22,0),q(w+.012,-1.22,0)],[q(-w-.012,1.18,0),q(w+.012,1.18,0)]],{...RUB,one:1,r:[0,y,0]});k.grid([[q(s*w,-1,.004),q(-s*w,-1,.004)],[q(s*w,1,.004),q(-s*w,1,.004)]],{m:M.ATLAS,c:-6,one:1,r:[0,y,0],uv:(p,i,j)=>[i,1-j]})};
// зеркало: корпус-капля, ножка, стекло
function mirror(k,x,y,z,o={}){const{w=.095,h=.062,l=.085}=o,ring=(dx,s)=>Array.from({length:9},(_,i)=>{const a=i/8*2*PI,f=v=>Math.sign(v)*pow(abs(v),o.e??.72),c=f(cos(a)),d=f(sin(a));return[x+dx-c*w*s*.22,y+d*h*s,z+c*w*s]}),m=[x-.02,y,z];
 k.grid([ring(l,.02),ring(l*.80,.62),ring(-.004,1),ring(-.035,.95)],{c:o.c??-11,m:o.m??M.CAR,g:'mi',r:m,uv:()=>[.5,2]});k.grid([ring(-.034,.95),ring(-.028,.01)],{m:M.CHROME,c:0x9aa4ac,r:[x+1,y,z]});k.pad(x+.0,y-h*.8,z-w-(o.arm??.075),x+.06,y-h*.25,z-w*.5,{...RUB})}
// салон: торпедо, руль, кресла
function cabin(b,o={}){const{k,S}=b,dk=b.dk,T=o.x??0,sc=o.sc??0x232427,hy=o.hy??0,dx=[1.05,.82,.64,.58,.60],dy=[.93,.94,.92,.855,.60];k.grid(dx.map((x,i)=>[0,.36,.71].map(z=>[x+T,dy[i]+hy,z])),{...dk,c:0x1b1c1e,g:'ds',r:[0,.3,0]});
 const st=[.47+T,.90+hy,-.36],a=.42,u=[0,0,1],v=[-sin(a),cos(a),0],R=.182;k.rod(Array.from({length:11},(_,i)=>{const t=i/10*2*PI;return add(add(st,u,cos(t)*R),v,sin(t)*R)}),.013,3,{...dk,c:0x141516,one:1,r:st});k.grid([[add(st,u,-R),add(st,u,R)],[add(add(st,u,-.05),v,-.07),add(add(st,u,.05),v,-.07)]],{...dk,c:0x17181a,one:1,r:[2,.9,-.36]});
 const q={m:M.CAR,uv:INN,c:sc,one:1},Y=.6*hy,r=o.rx??-.86;for(const z of[-.36,.36]){k.pad(-.08+T,.44+Y,z-.245,.06+T,1.0+hy,z+.245,{...q,s:-.17,k:.12});k.pad(.08+T,.40+Y,z-.25,.50+T,.545+Y,z+.25,q);k.pad(-.25+T,1.03+hy,z-.13,-.16+T,1.20+hy,z+.13,{...q,s:-.02,k:.15})}
 // водитель — только у едущих машин
 {const x=T-.06,Z=-.36,sk={m:M.SMOOTH,c:-8,one:1},cl={m:M.CLOTH??M.LEATHER,c:-9,one:1};k.part('drv');k.pad(x-.02,.50+Y,Z-.21,x+.17,1.03+hy,Z+.21,{...cl,s:-.13,k:.3});const hd=[x-.02,1.17+hy,Z],ov=(P,s,n=12)=>P.map(([y,cx,rx,rz])=>Array.from({length:n+1},(_,i)=>{const a=i/n*2*PI,c=cos(a),q=1-.10*c*c*c*(y<-.03?1:.3);return[hd[0]+cx+c*rx*s,hd[1]+y,hd[2]+sin(a)*rz*s*q]}));
  // голова: шея, подбородок, скулы, лоб; волосы — тот же овал чуть шире, спереди открыт
  k.grid(ov([[-.20,-.022,.062,.066],[-.13,-.016,.052,.054],[-.104,.012,.062,.046],[-.092,.020,.070,.052],[-.05,.008,.086,.066],[0,.002,.092,.073],[.045,0,.093,.076],[.09,-.006,.080,.069],[.118,-.010,.048,.044],[.128,-.012,0,0]],1),{...sk,m:M.SKIN,g:'fc',r:hd});k.grid(ov([[-.075,-.012,.086,.070],[-.02,-.004,.094,.076],[.05,-.004,.095,.080],[.085,-.008,.092,.077],[.122,-.012,.062,.054],[.140,-.014,0,0]],1.05),{m:M.LEATHER,c:-10,one:1,g:'hr',r:hd,skip:(i,j)=>j<3&&(i<(j===2?2:3)||i>(j===2?9:8))});
  k.grid([[add(hd,[.088,-.034,-.017]),add(hd,[.116,-.036,0]),add(hd,[.088,-.034,.017])],[add(hd,[.092,.020,-.006]),add(hd,[.100,.020,0]),add(hd,[.092,.020,.006])]],{...sk,m:M.SKIN,r:hd,g:'ns'});for(const e of[-1,1]){k.grid([[add(hd,[.0965,.006,e*.016]),add(hd,[.083,.006,e*.043])],[add(hd,[.0965,.018,e*.016]),add(hd,[.083,.017,e*.043])]],{m:M.LEATHER,c:0x1a1512,one:1,r:hd});k.grid([[add(hd,[.0975,.030,e*.013]),add(hd,[.081,.032,e*.048])],[add(hd,[.0975,.038,e*.013]),add(hd,[.081,.038,e*.048])]],{m:M.LEATHER,c:-10,one:1,r:hd});k.pad(hd[0]-.022,hd[1]-.03,hd[2]+e*.076-.008,hd[0]+.012,hd[1]+.028,hd[2]+e*.076+.008,{...sk,m:M.SKIN})}for(const e of[-1,1])k.rod([[x-.02,.93+hy,Z+e*.21],[x+.16,.74+hy,Z+e*.25],add(add(st,u,e*R*.86),v,R*.45)],.043,4,{...(e?cl:sk)});k.part('body')}
 if(o.rx===0)return;k.pad(r-.06,.48+Y,-.64,r+.08,.98+hy,.64,{...q,s:-.16,k:.04});k.pad(r-.25,.99+hy,.24,r-.16,1.12+hy,.5,{...q,one:0,k:.15});k.pad(r+.05,.40+Y,-.64,r+.5,.52+Y,.64,q);
 if(o.shelf)k.grid([[[r-.2,o.shelf,0],[r-.2,o.shelf,.62]],[[S.cb-.02,o.shelf+.01,0],[S.cb-.02,o.shelf+.01,.66]]],{...dk,c:0x202123,r:[0,0,0]})}
// дворники, жабо, ручки, антенна, спойлер, рейлинги
function trim(b,o={}){const{k,H,S,hood,rb,at,rib}=b,hr=hood[hood.length-1],jf=S.jf;k.grid([hr,hr.map((_,i)=>add(at(rb[0],i/jf),[0,.004,0]))],{...RUB,g:'jb'});
 const ws=(u,z)=>{const i=min(rb.length-2,u|0),q=r=>at(r,abs(z)/r.r[2]),p=mid(q(rb[i]),q(rb[i+1]),u-i);return add([p[0],p[1],z],[.55,.83,0],.014)};
 for(const[z0,z1]of o.wip??[[.02,-.60],[.60,.03]])k.rod([ws(.12,z0),ws(.16,(z0+z1)/2),ws(.30,z1)],.009,3,{...RUB,one:1});
 for(const[x,y]of o.hd??[]){const L=.088,c=H.side(x,y),a=H.side(x+L,y),e=H.side(x-L,y),q=(p,dy,dz)=>[p[0],p[1]+dy,p[2]+dz];k.grid([[q(a,-.006,.0015),q(e,-.006,.0015)],[q(a,.022,.0015),q(e,.022,.0015)]],{m:M.GLOSS,c:0x0d0e0f,r:[0,y,0]});k.grid([[q(a,-.013,.002),q(c,-.015,.012),q(e,-.013,.002)],[q(a,-.010,.012),q(c,-.013,.034),q(e,-.010,.012)],[q(a,.010,.010),q(c,.012,.030),q(e,.010,.010)],[q(a,.013,0),q(c,.015,.008),q(e,.013,0)]],{c:o.hc??-11,m:o.hm??M.CAR,g:'hd',uv:()=>[.5,2],r:[0,y,0]})}
 if(o.ant){const[x,y,l]=o.ant;k.rod([[x,y,0],[x-l*.8,y+l*.6,0]],.005,3,{...RUB,one:1})}
 if(o.sp){const e=rib(S.ir[1],S.ir[1],[0,.42,.76,.93])[0],[l,dn]=o.sp;const q=[1,1,.9,0],f=(x,y,d=0)=>e.map((p,i)=>add(p,[x*q[i],y*q[i]-(i===3?.006:0)-(i===2?d:0),0]));k.grid([f(.05,.004,.014),f(-l*.6,-dn*.35),f(-l,-dn),f(-l*.93,-dn-.02)],{g:'sp',uv:()=>[.5,2],c:-2});k.grid([f(-l*.93,-dn-.02),f(-.02,-.035)],RUB)}
 if(o.rail){const[i0,i1]=o.rail,p=rb.slice(i0,i1+1).filter((_,i)=>i%2===0).map(q=>add(at(q,.88),[0,.055,0]));p.unshift(add(p[0],[.09,-.05,0]));p.push(add(p[p.length-1],[-.09,-.055,0]));k.part('rail').rod(p,.017,3,{m:M.METAL,c:0x2a2c2f}).part('body')}}
// ветровики над стёклами и брызговики за колёсами
function extras(b){const{k,S,D,zs,yb}=b,n=D.length-1,cx=(D[0][0]+D[n][0])/2;k.part('vis');{const q=D.slice(S.sail===0?1:2,n-1);k.grid([q.map(p=>[p[0],p[1]+.008,p[2]+.004]),q.map(p=>[p[0]+(cx-p[0])*.02,p[1]-.022,zs(p[0],p[1]-.022)+.016]),q.map(p=>[p[0]+(cx-p[0])*.05,max(yb(p[0])+.03,p[1]-.062),zs(p[0],p[1]-.062)+.012])],{m:M.GLASS,c:0x101214,a:.86,gl:1,g:'vz'})}
 k.part('flap');for(const x of S.ax){const X=x-S.ra-.018,w=S.wy;k.pad(X-.012,w-.215,.60,X+.004,w+.02,.80,{...RUB,s:.02})}k.part('body')}
// такси: фонарь на крыше, шашечки или номер телефона на дверях, полоса под стёклами
function taxiKit(b,xs,rx,ry){const{k,H,yb}=b,n=xs.length-1,ln=(X,y,e)=>X.map(x=>add(H.side(x,typeof y==='number'?y:y(x)),[0,0,e])),pic=(X,ys,c,f)=>{for(const s of[1,-1])k.grid(ys.map(y=>ln(X,y,.004).map(p=>[p[0],p[1],p[2]*s])),{m:M.CARPIC,c,one:1,r:[0,ys[0],0],uv:(p,i,j)=>{const u=(p[0]-X[0])/(X[X.length-1]-X[0]);return[f&&s>0?1-u:u,1-j/(ys.length-1)]}})};
 k.part('chk');pic(xs,[.555,.665],-20);k.part('num');pic([.56,.40,0,-.38],[.455,.547,.665],-22,1);
 k.part('band').grid([ln([.93,...xs,-1.05],x=>yb(x)-.056,.003),ln([.93,...xs,-1.05],x=>yb(x)-.010,.003)],{m:M.GLOSS,c:-3,r:[0,.8,0],a:1});
 k.part('sign');const q=(x,y,w)=>[[x,y,-w],[x,y,w]],a=[rx+.095,rx-.095],m={c:-21,m:M.ATLASLIT,a:.45,one:1,r:[rx,ry+.05,0]},Y=[ry+.012,ry+.125],e=[[a[0],Y[0],.29],[a[0]-.045,Y[1],.235],[a[1]+.045,Y[1],.235],[a[1],Y[0],.29]],o={...m,one:0,uv:()=>[.195,.5]};for(const s of[0,1])k.grid([q(a[s],Y[0],.29),q(a[s]+(s?.045:-.045),Y[1],.235)],{...m,uv:(p,i,j)=>[s?i:1-i,1-j]});
 k.grid([[e[0],e[3]],[e[1],e[2]]],o);k.grid([[e[1],e[2]],[[e[1][0],e[1][1],0],[e[2][0],e[2][1],0]]],o);k.part('body')}
// чёрный молдинг по дверям, поперечины на крыше
function mould(b,y){const{k,H,S}=b,[x0,xB]=S.door;k.part('mold');for(const X of[[x0-.05,(x0+xB)/2,xB+.02],[xB-.02,-.42,S.ax[1]+S.ra+.10]])k.grid([[-.028,.003],[0,.013],[.028,.003]].map(([d,e])=>X.map(x=>add(H.side(x,y+d),[0,0,e]))),{...RUB,g:'md'+X[0]});k.part('body')}
function racks(b,I){const{k,rb,at}=b;k.part('bars');for(const i of I){const e=at(rb[i],.97),y=e[1]+.10;k.rod([[e[0],e[1],e[2]],[e[0],y,e[2]-.03],[e[0],y,-e[2]+.03],[e[0],e[1],-e[2]]],.02,4,{m:M.METAL,c:0x9a9ea2,one:1})}k.part('body')}
// задний дворник: от низа стекла вбок
const rwip=(b,u)=>{const N=b.N,f=(u,z)=>{const i=min(N-2,u|0),g=r=>b.at(r,abs(z)/r.r[2]),p=mid(g(b.rb[i]),g(b.rb[i+1]),u-i);return[p[0]-.018,p[1]+.008,z]};b.k.rod([f(u,.02),f(u-.12,.16),f(u-.30,.40)],.009,3,{...RUB,one:1})};
const cols=S=>{const na=S.na??10,a=S.F.length,b=a+(S.E0?.length??0)+na+1+S.D.length+na+1+(S.E?.length??0);return{a,b}};
const skew=(S,t)=>S.sk=(c,r)=>{if(!(c.e>0))return 0;for(const[f,a]of t)if(abs(c.f-f)<.01)return a[r];return 0};
// отражатели заднего бампера и труба глушителя
const tail=(k,x,y,z,ex)=>{k.grid([[[x+.022,y-.022,z+.075],[x,y-.022,z-.075]],[[x+.022,y+.022,z+.075],[x,y+.022,z-.075]]],{m:M.GLOSS,c:0x8f0d0a,a:.6,r:[0,y,0]});if(ex)k.turn(ex,[-1,0,0],[[.024,.10],[.024,-.05],[.018,-.05]],7,{m:M.METAL,c:0x77726c,one:1,r:ex})};
function sedan(){const S=SED,{b:B}=cols(S),f=[3,7,4,6],g=[0,2,4,6],i=[0,2,1,2],w=[4,6,1,2],r=[B-1,B+4,4,6];S.holes=[f,g,i,r];skew(S,[[.60,[0,-.02,-.02,-.02,-.09,-.03,.04,.03]],[.47,[0,.06,-.02,0,-.05,0,.03,0]]]);
 const b=body(S),k=b.k;lampF(b,f);lampR(b,r,3,(i,j)=>j===1&&i>0);grille(b,g,{n:2,chr:1});grille(b,i,{n:2,t:.07});fog(b,w);
 plate(k,2.206,.475,1,.05);plate(k,-2.158,.845,-1,-.05);mirror(k,.70,1.035,.925);cabin(b,{shelf:1.0});tail(k,-2.168,.405,.60,[-2.10,.215,-.45]);trim(b,{ant:[-.72,1.43,.30],hd:[[.05,.815],[-.86,.845]]});extras(b);mould(b,.50);taxiKit(b,[.80,.40,.0,-.42,-.74],-.10,1.468);return k}
function hatch(){const S=HAT,{b:B}=cols(S),f=[3,7,4,6],g=[0,2,4,5],i=[0,3,1,3],r=[B-1,B+3,4,7];S.holes=[f,g,i,r];skew(S,[[.60,[0,-.02,-.02,-.02,-.05,-.03,.04,.03]],[.47,[0,.02,.04,0,0,0,0,0]]]);
 const b=body(S),k=b.k;lampF(b,f);lampR(b,r,4,(i,j)=>j===2);grille(b,g,{n:0,chr:1});grille(b,i,{n:3,t:.08});
 plate(k,2.106,.47,1,.05);plate(k,-2.042,.80,-1,-.12);mirror(k,.63,1.05,.915);cabin(b,{x:-.06,shelf:1.02,rx:-.90});tail(k,-2.05,.42,.62,[-1.98,.225,-.45]);trim(b,{ant:[-.95,1.47,.28],hd:[[.09,.835],[-.86,.87]],sp:[.15,.05]});rwip(b,15.7);extras(b);mould(b,.505);racks(b,[6,9]);k.part('fog');fog(b,[4,6,1,2]);return k}
function suv(){const S=SUV,{b:B}=cols(S),f=[3,7,4,6],g=[0,3,4,6],i=[0,3,1,2],w=[4,6,2,3],r=[B,B+3,4,7];S.holes=[f,g,i,r];skew(S,[[.60,[0,.02,.02,-.02,-.09,-.06,-.02,0]]]);
 const b=body(S),k=b.k;lampF(b,f);lampR(b,r,5,(i,j)=>j===2);grille(b,g,{n:3,t:.11,bm:M.CHROME,bc:0x8d9296});grille(b,i,{n:1,t:.12});fog(b,w);
 plate(k,2.142,.57,1,0);plate(k,-2.128,.88,-1,-.1);mirror(k,.60,1.165,.945,{w:.10,h:.072});cabin(b,{x:-.10,hy:.13,shelf:1.10,rx:-.95});tail(k,-2.12,.50,.66,[-2.04,.30,-.45]);trim(b,{ant:[-1.35,1.59,.22],hd:[[.07,.92],[-.90,.95]],hc:-1,sp:[.10,.03],rail:[5,11]});rwip(b,15.7);extras(b);return k}
// брус по дуге в плане: бамперы, молдинги; p — [x,z] от середины вбок, pr — [наружу, высота]
const bar=(k,p,pr,o)=>k.grid(pr.map(([d,y])=>p.map((q,i)=>{const a=p[max(0,i-1)],b=p[min(p.length-1,i+1)],t=unit([b[0]-a[0],0,b[1]-a[1]]),s=p[0][0]<0?-1:1;return[q[0]+s*abs(t[2])*d,y,q[1]+abs(t[0])*d]})),o);
function vaz(){const S=VAZ,{b:B}=cols(S),g=[0,5,3,5],r=[B+1,B+3,3,5];S.holes=[g,r];
 const b=body(S),{k,H,rb}=b;grille(b,g,{n:0,d:.05});{const l=(y,x)=>[0,.17,.345].map(z=>[x,y,z]);for(let i=0;i<5;i++){const y=.562+i*.039;k.grid([l(y-.008,1.955),l(y,1.972),l(y+.008,1.955)],{m:M.GLOSS,c:0x33363a})}k.grid([[1.955,.545,.36],[1.985,.74,.36]].map(([x,y,z])=>[[x,y,z-.012],[x,y,z+.012]]),CHR)}
 for(const z of[.452,.632]){const c=[1.968,.642,z];k.turn(c,[1,0,0],[[.088,-.02],[.088,.012],[.074,.008]],11,CHR);k.turn(c,[1,0,0],[[.075,.008],[.048,.021],[0,.028]],10,{m:M.CARPIC,c:-28,uv:p=>[.5+(p[2]-z)/.15,.5-(p[1]-.642)/.15]});k.part('lit').turn(add(c,[1,0,0],.028),[1,0,0],[[0,.004],[.045,-.004]],8,{m:M.EMIT,c:0xffe9b8,a:1,r:c}).part('body')}
 lampR(b,r,6,(i,j)=>i===1&&j===1);
 for(const s of[1,-1]){const x=s>0?2.02:-2.045,p=[[x,0],[x,.45],[x-s*.005,.70],[x-s*.05,.80],[x-s*.14,.835],[x-s*.32,.845]];bar(k,p,[[-.03,.385],[.0,.395],[.014,.44],[0,.485],[-.03,.495]],{...CHR,c:0xb4b9bd,g:'bm'});bar(k,p,[[.012,.425],[.022,.44],[.012,.455]],{...RUB,g:'br'});plate(k,s>0?2.042:-2.012,s>0?.445:.675,s)}
 // молдинг, водосток, сопло на задней стойке
 {const x=[.90,.45,0,-.45,-.70];k.grid([-.012,0,.012].map((d,i)=>x.map(v=>add(H.side(v,.50+d),[0,0,i===1?.012:.002]))),CHR);k.rod(rb.slice(1,13).filter((_,i)=>i%2===0||i===11).map(q=>add(q.r,[0,.004,.006])),.009,3,CHR);const e=(x,y)=>[x,y,b.zs(x,y)+.004];k.grid([[e(-.98,1.02),e(-1.14,1.02)],[e(-.94,1.08),e(-1.06,1.08)]],RUB)}
 mirror(k,.70,1.0,.87,{w:.075,h:.05,l:.05,e:.4,m:M.LEATHER,c:0x141516,arm:.05});cabin(b,{x:-.10,hy:-.03,shelf:.90,sc:0x3a2d24,rx:-.72});trim(b,{hd:[[.06,.80],[-.80,.80]],hc:0xc2c7ca,hm:M.CHROME});return k}
function van(){const S=VAN,f=[3,5,4,6],w=[5,6,4,6],g=[0,2,4,6];S.holes=[f,w,g];
 const b=body(S),{k,H,rb,at,zs}=b;lampF(b,f,{pic:8,cup:[[.5,.5,.06]],ax:[1,.02,.12]});k.grid(H.sub(...w),{m:M.GLOSS,c:0xe0720e,a:.6,g:'tn'});grille(b,g,{n:1,t:.13,bm:M.LEATHER,bc:0x9a9da0});for(const z of[.10,.215,.33])k.grid([[2.568,.745],[2.545,.895]].map(([x,y])=>[[x,y,z-.012],[x,y,z+.012]]),{m:M.LEATHER,c:0x9a9da0});
 plate(k,2.668,.555,1,.05);plate(k,-2.646,.68,-1,0,-.40);mirror(k,1.47,1.36,1.075,{w:.085,h:.145,l:.06,e:.35,m:M.LEATHER,c:0x8b8e90,arm:.06});
 // выштамповки глухого борта, рёбра крыши, водосток
 for(const[x0,x1]of[[.46,-.36],[-.54,-1.34],[-1.52,-2.12]]){const l=(e,h)=>{const a=x0-e,c=x1+e,y0=1.37+e,y1=1.85-e,q=.05;return[[a-q,y0],[c+q,y0],[c,y0+q],[c,y1-q],[c+q,y1],[a-q,y1],[a,y1-q],[a,y0+q],[a-q,y0]].map(([x,y])=>[x,y,zs(x,y)+h])},u={uv:()=>[.5,2]};k.grid([l(0,.001),l(.022,.011)],{...u,g:'v'});const p=l(.022,.011);k.grid([[p[7],p[6],p[5]],[p[0],mid(p[0],p[5]),p[5]],[p[1],mid(p[1],p[4]),p[4]],[p[2],p[3],p[4]]],{...u,g:'w'})}
 for(const i of[7,11,17])k.rod([-1,-.8,-.4,0,.4,.8,1].map(w=>{const p=at(rb[i],abs(w));return[p[0],p[1]+.002,p[2]*Math.sign(w)]}),.014,3,{one:1,c:-1,uv:()=>[.5,2]});k.rod(rb.slice(2,24).filter((_,i)=>i<4||i===21||i%3===1).map(q=>add(q.r,[0,.004,.008])),.011,3,{c:-1,uv:()=>[.5,2]});
 // зад: стёкла дверей, шов, фонари, подножка
 const rq=(z0,z1,y0,y1,o,e=.006)=>k.grid([[z0,y0],[z0,y1]].map(([,y])=>[z0,z1].map(z=>[-2.632-e-.012*(1.9-y>0?1:0),y,z])),{r:[0,1,0],...o});rq(.10,.70,1.34,1.88,{m:M.GLOSS,c:0x0b0d0f});rq(0,.008,.50,2.02,{m:M.GLOSS,c:0x08090a});for(const[y,c]of[[.80,0xe0720e],[.895,0xb3100c],[.99,0xe6dcd6]])rq(.80,.90,y,y+.09,{m:M.GLOSS,c,a:.6});k.part('lit');rq(.80,.90,.895,.985,{m:M.EMIT,c:0xff2010,a:.42},.009);k.part('body');k.pad(-2.70,.38,-.86,-2.58,.46,.86,{...RUB,one:1});
 cabin(b,{x:.86,hy:.34,sc:0x2c3038,rx:0});k.grid([[[.55,.55,0],[.55,.55,.9]],[[.55,2.0,0],[.55,2.0,.8]]],{...b.dk,c:0x2a2c2e,r:[-3,1,0]});trim(b,{hd:[[.84,1.02]],hc:0x141516,hm:M.LEATHER,wip:[[.05,-.72],[.74,.03]]});return k}
// ── колёса: ось по z, лицо на +z ──
const R0=.31;
function tyre(k,R,w,rr){k.turn([0,0,0],[0,0,1],[[R,-w+.02],[R,w-.028],[R-.016,w-.004],[rr,w-.004]],20,{m:M.LEATHER,c:0x151617,one:1,g:'t',r:[0,0,-.12]});}
function wheel(t){const k=new Kit(),z=[0,0,1];
 if(t<4){const R=R0,w=.0975,rr=.205,c=[0xb4b9bd,0xa7acb0,0x9a9ea2,0x2a2c2f][t],mt={m:M.METAL,c,one:1};tyre(k,R,w,rr);k.turn([0,0,0],z,[[rr,w-.004],[rr-.017,w-.008]],20,mt);k.turn([0,0,0],z,[[rr-.012,w-.012],[.05,-.012]],11,{...mt,c:0x3d3f41,r:[0,0,.3],in:1});
  const n=[5,5,5,9][t],q=t===1?[[-1,-.012],[-.66,0],[0,-.022],[.66,0],[1,-.012]]:t===3?[[-1,-.012],[0,0],[1,-.012]]:[[-1,-.012],[-.7,0],[.7,0],[1,-.012]],W=[[.034,.030],[.036,.050],[.030,.046],[.014,.018]][t];
  for(let i=0;i<n;i++){const a=i/n*2*PI+PI/2,p=(r,e,h)=>[cos(a)*r-sin(a)*e,sin(a)*r+cos(a)*e,h],L=[[.045,w-.030,W[0]],[.128,w-.017,(W[0]+W[1])/2],[rr-.012,w-.012,W[1]]];k.grid(q.map(([e,d])=>L.map(([r,h,v])=>p(r,e*v,h+d))),{...mt,g:'s'+i,r:[0,0,-.3]})}
  k.turn([0,0,0],z,[[.055,w-.042],[.048,w-.025],[0,w-.019]],8,{...mt,g:'h',r:[0,0,-.3]})}
 else if(t===7){
  // Матовый литой диск на ходу. Пять широких спиц с ребром, в глубине тёмный тормозной диск.
  // Профиль шины оставлен круглым, мелкие грани перенесены со ступицы на спицы.
  const w=.0975,rr=.213,mt={m:M.METAL,one:1};tyre(k,R0,w,rr);
  k.turn([0,0,0],z,[[rr,w-.004],[.194,w-.012]],20,{...mt,c:0xc3c6c8});
  k.turn([0,0,0],z,[[.208,w-.016],[0,w-.06]],10,{...mt,c:0x393b40});
  for(let i=0;i<5;i++){
   const a=i*2*PI/5,p=(r,x,h)=>[cos(a)*r-sin(a)*x,sin(a)*r+cos(a)*x,w+h];
   k.grid([-1,0,1].map(e=>[p(.037,e*.023,-.022-.012*abs(e)),p(.195,e*.036+.009,-.006-.010*abs(e))]),{...mt,c:0xa5a9ae,r:[0,0,-.3]})
  }
  k.turn([0,0,0],z,[[.053,w-.022],[0,w-.012]],8,{...mt,c:0xbfc2c3})}
 else{const R=R0,w=.0975,rr=.2,mt={m:M.METAL,one:1},hole=(n,r0,r1,a0,h,c)=>{for(let i=0;i<n;i++){const a=i/n*2*PI,p=(r,d)=>[cos(a+d)*r,sin(a+d)*r,h];k.grid([[p(r0,-a0*1.1),p(r0,a0*1.1)],[p(r1,-a0),p(r1,a0)]],{m:M.SMOOTH,c,one:1,r:[0,0,-1]})}};tyre(k,R,w,rr);
  if(t===4){k.turn([0,0,0],z,[[rr,w-.004],[rr-.022,w+.004],[.065,w-.004],[0,w+.006]],16,{...mt,c:0xa9aeb2});hole(9,.105,.165,.13,w+.0045,0x1a1b1d)}
  else if(t===5){k.turn([0,0,0],z,[[rr,w-.004],[rr-.022,w-.008],[rr-.034,w-.045],[.125,w-.034],[.06,w-.046],[.035,w-.028],[0,w-.026]],14,{...mt,c:0x7d8183});hole(8,.13,.158,.11,w-.032,0x0c0c0d)}
  else{k.turn([0,0,0],z,[[rr+.012,w-.004],[rr-.01,w-.008],[rr-.022,w-.05],[.10,w-.035],[.075,w-.02],[.07,w+.012],[0,w+.018]],16,{...mt,c:0xb9bbb8});hole(6,.12,.15,.14,w-.033,0x0c0c0d)}}
 return k}
const T={},make=t=>T[t]??=(t>='0'&&t<='9'?wheel(+t):{sedan,hatch,suv,vaz,van}[t]()).done();
// оси колёс, их радиус и вылет; какие диски бывают
const AT={sedan:[1.35,-1.22,.31,.742],hatch:[1.27,-1.27,.31,.732],suv:[1.30,-1.32,.345,.772],vaz:[1.30,-1.124,.297,.69],van:[1.63,-1.27,.345,.845]},DSK={sedan:[0,4,1,4,2,0,3,4],hatch:[4,2,0,4,3,0],suv:[5,0,2,5,4],vaz:[5],van:[6]};
const OLD=[0xe6e4dc,0xc9bf9f,0x6b1f1f,0x2c4a63,0x7d8b78,0x9c4a2a,0xe6e4dc],WORK=[0xe9e9e6,0xe9e9e6,0x27506f,0xe4e3dd,0xe9e9e6,0x8d9296],SKIN=[0xc99b7d,0xb98668,0xd6ab8e],COAT=[0x23262b,0x3b4450,0x5a2b28,0x4c4a40],HAIR=[0x2a2019,0x14110f,0x6e675f],PIC=['shash','taxi','taxn','lampS','lampH','lampU','lampV','farA','farR','tuman'];
// случайность от места: своя, чтобы число вызовов R() и расстановка на улице не менялись
const hs=(x,z,i)=>{const v=sin(x*12.9898+z*78.233+i*37.719)*43758.5453;return v-Math.floor(v)},NP=8;
// kind: 0 седан (каждый шестой — «шестёрка»), 1 хэтчбек, 2 кроссовер (вдоль улиц изредка фургон), 3 такси, 4 кроссовер, 5 «шестёрка», 6 фургон, 7 просто седан. o.run — едет: фары, водитель, литые диски
export function car(m,R,x,z,dir,c,kind=0,o={}){const np=R()*NP|0;R();const h=i=>hs(x+(o.seed??0)*7.3,z,i),pick=(a,i)=>a[h(i)*a.length|0],taxi=kind===3||c===0xf2b705,par=abs(sin(dir))<1e-4;
 const t=kind===5?'vaz':kind===6?'van':kind===4?'suv':taxi||kind===7?'sedan':kind===1?'hatch':kind===2?(par&&h(1)<.12?'van':h(1)>.68?'sedan':'suv'):h(1)<.17?'vaz':'sedan',W=o.run?7:pick(DSK[t],2);
 car.q=[t,dir];const v3=c=>typeof c==='number'?hex(c):c,lv=taxi?(o.run||h(3)<.45?0:h(3)<.75?1:2):-1;let p1=v3(c),p2=p1,p3=p1,p4;if(t==='vaz')p1=p2=v3(pick(OLD,4));if(t==='van')p1=p2=v3(pick(WORK,4));if(lv>0){p1=v3(0xe9e9e4);p2=v3(lv===1?0x1f8a3c:0xb3201c);p3=v3(lv===1?0xf2c21a:0xb3201c);if(lv===2)p4=p1}else if(lv===0)p1=p2=v3(0xf2b705);
 const tint=h(5)<.35&&!taxi&&t!=='vaz',bz=h(6)<.55?0x2c2f32:0x70767a,cheap=!taxi&&(t==='hatch'||t==='sedan')&&h(16)<.3,rust=t==='vaz'?.35+.6*h(7):t==='van'?.2+.5*h(7):0,pl=A['plate'+np].r,w1=[1,1,1],ru=[.20,.085,.035];
 // краски: корпус, крыша, полоса, заднее стекло, нутро фары, номер, —, лицо, куртка, волосы, ручки с зеркалами, капот с багажником
 const pr=[p1,p2,p3,v3(tint?0x2a3033:0xc6d3cf),v3(bz),w1,w1,v3(pick(SKIN,8)),v3(pick(COAT,9)),v3(pick(HAIR,10)),cheap?v3(0x17181a):p1,p4??p2];
 // Только движущийся хэтчбек. Чуть шире колея и плечо кузова, компактнее верх салона.
 // Не меняем общую выкройку припаркованных машин с рассчитанным светом.
 const sport=o.run&&t==='hatch';
 const put=(P,f)=>{const b=m.n;for(const v of P.v){let k,a=v.a,[s,w]=v.uv,r;if(v.c<=-20){r=A[v.c===-27&&bz<0x303030?'farB':PIC[-20-v.c]].r;k=v.c===-20||v.c===-22?p1:w1}else if(v.c<0){k=pr[-1-v.c];if(v.c===-6)r=pl;else if(v.c===-4)a=tint?.86:.45}else k=v3(v.c);if(o.run&&v.m===M.GLASS)a=max(a,v.p[0]>.9?.6:.76);
   if(r){s=lerp(r[0],r[2],s);w=lerp(r[1],r[3],w)}else if(rust&&v.m===M.CAR&&v.c<0&&v.p[1]<.62){const q=rust*cl((.60-v.p[1])/.42)*cl(hs(Math.round(v.p[0]*9),v.p[2]>0?1:2,x+z)*2.4-.9);if(q>.02)k=mid(k,ru,q)}
   if(sport&&!f){
    const [X,Y,Z]=v.p,[nx,ny,nz]=v.n,side=abs(Z),roof=cl((Y-.96)/.5);
    let mat=v.m;
    // В глубине салона свет слабее, чем на открытом воздухе.
    if(P===B.drv)k=k.map(c=>c*.65);
    // Сатиновая окантовка остекления, затемнённый задний ряд, прозрачные линзы и разные секции фар.
    if(mat===M.LEATHER&&v.c===0x0a0b0c&&side>.5){mat=M.METAL;k=0xa5adb2}
    if(mat===M.GLASS&&v.c!==0x101214){
     if(X>1.5)a=.45;
     else if(X<-.06){k=0x233440;a=.86}
     else{k=0x647c83;a=.65}
    }
    if(mat===M.EMIT&&X>1){k=side>.70?0xffdca0:0xfff4de;a=side>.70?.41:.78}
    if(mat===M.CAR&&v.c<0&&side>.54){
     const edge=cl(1-abs(Y-(.845-.045*X))/.13),gain=.91+.26*edge;
     k=k.map(c=>min(1,c*gain))
    }
    const wide=1.045-.055*roof;
    m.set(mat,k,a);m.v(X,Y-.032*roof,Z*wide,nx,roof>0&&roof<1?(ny+.11*Z*nz/wide)/.936:ny,nz/wide,s,w)
   }else{m.set(v.m,k,a);f?f(v,s,w):m.v(v.p[0],v.p[1],v.p[2],v.n[0],v.n[1],v.n[2],s,w)}}
  for(let i=0;i<P.i.length;i+=3)m.tri(b+P.i[i],b+P.i[i+1],b+P.i[i+2]);if(P.gi.length){m.glass=true;for(let i=0;i<P.gi.length;i+=3)m.tri(b+P.gi[i],b+P.gi[i+1],b+P.gi[i+2]);m.glass=false}};
 // необязательные мелочи — пока стоящая машина укладывается в 3500 вершин
 m.push().T(x,0,z).RY(dir);const B=make(t),wh=make(''+W).body;let N=4*wh.v.length;const on=n=>{put(B[n]);N+=B[n].v.length},opt=(n,p)=>{if(B[n]&&p&&N+B[n].v.length<=3500)on(n)};on('body');if(o.run){on('lit');on('drv');if(sport)on('fog')}if(taxi){on('sign');on(lv===1?'num':'chk');if(lv>0)on('band')}opt('rail',h(11)<.75);opt('mold',cheap||t==='hatch'&&h(17)<.3);opt('vis',h(12)<.4);opt('bars',h(18)<.14);opt('flap',!taxi&&h(13)<.45);
 const[xf,xr,wy,wz]=AT[t],sc=wy/R0,st=o.run?0:(h(14)<.4?(h(15)-.5)*.42:0);[[xf,1],[xf,-1],[xr,1],[xr,-1]].forEach(([X,e],i)=>{const a=h(20+i)*6.283,ca=cos(a),sa=sin(a),y=(e>0?0:PI)+(i<2?st:0),cy=cos(y),sy=sin(y),f=(q,d)=>{const X1=(q[0]*ca-q[1]*sa)*d,Y1=(q[0]*sa+q[1]*ca)*d,Z1=q[2]*d;return[X1*cy+Z1*sy,Y1,-X1*sy+Z1*cy]};put(wh,(v,s,w)=>{const p=f(v.p,sc),n=f(v.n,1);
  // У металла диска UV свободны. Передаём ось и радиус в миллиметрах для качения в WV.
  if(o.run&&v.m===M.METAL){s=X;w=-Math.round(wy*1000)}
  m.v(p[0]+X,p[1]+wy,p[2]+wz*e*(sport?1.045:1),n[0],n[1],n[2],s,w)})});m.pop()}
// для просмотра формы вне игры
export {make,AT};
