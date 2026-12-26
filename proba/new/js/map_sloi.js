// Готовая картинка города. Рисуется плитками в холст с запасом вокруг экрана, а палец двигает холст целиком:
// в кадре жеста город не перерисовывается. Новые плитки и чёткость после щипка подходят порциями.
// Снизу лежит весь город помельче: он виден по краям, пока плиток ещё нет.
import {g2} from './bayty.js';
const {floor,ceil,min,max,round,hypot,abs}=Math;
const OV=10e6;// больше стольких точек холст не заводим (у айфона предел 16,7 млн)
class Buf{
 constructor(c){this.c=c;this.g=g2(c);this.done=new Set();this.s=0;this.ver=-1;this.nx=this.ny=0}
 size(nx,ny,T,d){if(nx===this.nx&&ny===this.ny&&T===this.T&&d===this.d)return;Object.assign(this,{nx,ny,T,d});this.c.width=nx*T;this.c.height=ny*T;this.c.style.width=nx*T/d+'px';this.c.style.height=ny*T/d+'px';this.done.clear();this.s=0;this.ver=-1}
 reset(s,ver){this.s=s;this.sd=s*this.d;this.ver=ver;this.done.clear();this.g.setTransform(1,0,0,1,0,0);this.g.clearRect(0,0,this.c.width,this.c.height)}
 // какие плитки видны, если смотреть из v
 see(v,W,H){const q=this.sd/this.T,a=W/2/v.s,b=H/2/v.s,e=.01;return[floor((v.x-a)*q+e),floor((v.y-b)*q+e),floor((v.x+a)*q-e),floor((v.y+b)*q-e)]}
 all(r){if(!this.s||(r[2]-r[0]+1)*(r[3]-r[1]+1)>this.nx*this.ny)return false;for(let j=r[1];j<=r[3];j++)for(let i=r[0];i<=r[2];i++)if(!this.done.has(i+','+j))return false;return true}
 holds(r){return r[0]>=this.i&&r[1]>=this.j&&r[2]<this.i+this.nx&&r[3]<this.j+this.ny}
 // где стоять холсту: вокруг v, но без запаса за краем города
 org(v,b){const q=this.sd/this.T,f=(c,n,a,z)=>{a=floor(a*q);z=ceil(z*q);return n>=z-a?a-floor((n-z+a)/2):min(z-n,max(a,round(c*q-n/2)))};return[f(v.x,this.nx,b[0],b[2]),f(v.y,this.ny,b[1],b[3])]}
 move(i,j){if(this.done.size&&(abs(i-this.i)<this.nx&&abs(j-this.j)<this.ny)){const g=this.g;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='copy';g.drawImage(this.c,(this.i-i)*this.T,(this.j-j)*this.T);g.globalCompositeOperation='source-over';for(const k of this.done){const[a,b]=k.split(',').map(Number);if(a<i||b<j||a>=i+this.nx||b>=j+this.ny)this.done.delete(k)}}else if(this.done.size)this.reset(this.s,this.ver);this.i=i;this.j=j}
 put(v,W,H,z,dpr){const k=v.s/this.s,one=abs(k-1)<2e-4,r=q=>one?round(q*dpr)/dpr:q,x=r((this.i*this.T/this.sd-v.x)*v.s+W/2),y=r((this.j*this.T/this.sd-v.y)*v.s+H/2),t=`translate3d(${x}px,${y}px,0) scale(${one?1:k})`;if(t!==this.t)this.c.style.transform=this.t=t;this.show(z)}
 show(z){if(z===this.z)return;this.z=z;this.c.style.display=z?'block':'none';this.c.style.zIndex=z}
}
export class Sloi{
 // paint(g,v,w,h,d,район) рисует город; район — кусок города в его единицах
 constructor(box,c,paint){this.paint=paint;const n=()=>{const c=document.createElement('canvas');return c},a=n(),u=n();box.prepend(u);box.append(a);this.A=[new Buf(c),new Buf(a)];this.U=new Buf(u);this.top=this.A[0];this.ver=0;this.cost=4;
  // телефон забрал память у холстов, пока страница была в стороне
  for(const b of[...this.A,this.U]){b.c.addEventListener('contextrestored',()=>{this.ver++})}}
 // W,H — экран, d — плотность, J — город, b — его края вместе с полями
 size(W,H,d,J,b){Object.assign(this,{W,H,d,b});const T=round((W<760?192:256)*d);let nx=ceil(W*d/T)+1,ny=ceil(H*d/T)+1;for(const k of[0,1,0]){const x=nx+(k?0:1),y=ny+(k?1:0);if(x*y*T*T<OV)nx=x,ny=y}
  // меняется только высота (адресная строка, клавиатура): холсты прежние, если их хватает
  const A=this.A[0];if(A.T===T&&A.d===d&&A.nx===nx&&A.ny>=ny&&A.ny<=ny+2)ny=A.ny;for(const q of this.A)q.size(nx,ny,T,d);this.J=J;if(this.U.nx!==4)this.U.size(4,ceil(J.h/J.w*4),350,1)}
 drop(){for(const q of[...this.A,this.U])q.size(1,1,1,1)}
 tile(b,i,j){const T=b.T,g=b.g,x=(i-b.i)*T,y=(j-b.j)*T,w=b.nx*T/b.d,h=b.ny*T/b.d,p=20/b.s;b.done.add(i+','+j);g.save();g.setTransform(1,0,0,1,0,0);g.beginPath();g.rect(x,y,T,T);g.clip();this.paint(g,{x:(b.i*T/b.d+w/2)/b.s,y:(b.j*T/b.d+h/2)/b.s,s:b.s},w,h,b.d,[i*T/b.sd-p,j*T/b.sd-p,(i+1)*T/b.sd+p,(j+1)*T/b.sd+p]);g.restore()}
 // что ещё не нарисовано: сначала видимое, от середины к краям
 todo(b,r){const L=[],cx=(r[0]+r[2])/2,cy=(r[1]+r[3])/2;for(let j=b.j;j<b.j+b.ny;j++)for(let i=b.i;i<b.i+b.nx;i++)if(!b.done.has(i+','+j)){const v=i>=r[0]&&i<=r[2]&&j>=r[1]&&j<=r[3];L.push([i,j,hypot(i-cx,j-cy)+(v?0:100),v])}return L.sort((a,b)=>a[2]-b[2])}
 // весь видимый город сразу: первый показ
 now(v){const b=this.A[0];b.reset(v.s,this.ver);b.i=b.j=0;[b.i,b.j]=b.org(v,this.b);for(const q of this.todo(b,b.see(v,this.W,this.H)))if(q[3])this.tile(b,q[0],q[1]);this.top=b;this.lay(v)}
 // кадр: v — откуда смотрим, goal — куда летим, hot — палец ещё на карте
 frame(v,goal,hot,hs,pinch){const{W,H,A,ver}=this,to=goal??v,near=(b,s)=>b.ver===ver&&b.s&&abs(b.s/s-1)<2e-4,k=this.top.s/v.s;if(!W)return;if(!A[0].s&&!A[1].s&&!this.U.done.size)this.now(v);
  // Пока пальцы движутся, под краями есть весь город. Не начинаем заново
  // плитку промежуточного масштаба, если готовый слой ещё достаточно чёткий.
  if(pinch&&!goal&&k>=.6&&this.top.ver===ver&&this.U.s&&this.U.ver===ver&&this.U.done.size===this.U.nx*this.U.ny){
   const b=A.find(b=>b!==this.top);
   if(k<1&&b.s>this.top.s&&b.ver===ver&&b.all(b.see(v,W,H)))this.top=b;
   this.lay(v);return
  }
  // При щипке не чередуем два готовых слоя. Когда верхний уже покрывает
  // экран, оставляем более чёткий до отпускания, в том числе у границы near.
  if(hot&&!goal&&this.top.ver===ver&&k>=.6&&k<=1.7&&this.top.all(this.top.see(v,W,H))){
   const other=A.find(b=>b!==this.top);
   if(k>=1||other.s<=this.top.s){this.lay(v);return}
  }
  let b=A.find(b=>near(b,to.s));
  if(!b){const o=A.find(b=>b!==this.top);/* недоделанный слой почти того же размера доводим, чтобы щипок не начинал всё сначала */if(hot&&!goal&&o.ver===ver&&o.s&&o.s/v.s>.6&&o.s/v.s<1.6)b=o;else if(goal||!hot||k<.6||k>1.7){b=this.top.s?o:this.top;b.reset(to.s,ver);[b.i,b.j]=b.org(to,this.b)}}
  if(b){const at=near(b,to.s)?to:v,r=b.see(at,W,H);if(!b.holds(r)&&r[2]-r[0]<b.nx&&r[3]-r[1]<b.ny){const[i,j]=b.org(at,this.b);if(i!==b.i||j!==b.j)b.move(i,j)}
   const L=this.todo(b,r),t=performance.now();for(let n=0;n<L.length;n++){if(hot&&!goal&&!L[n][3])break;if(n&&performance.now()-t+this.cost>(hot||goal?3.5:7))break;const q=performance.now();this.tile(b,L[n][0],L[n][1]);this.cost+=(performance.now()-q-this.cost)*.2}
   if(b.all(b.see(v,W,H)))this.top=b;this.left=L.length;
   // мелкий общий вид — когда экран уже чёткий
   if(!hot&&!goal&&!L.length&&this.U.ver!==ver){const U=this.U;U.d=1400/this.J.w/hs;U.c.style.width=1400/U.d+'px';U.c.style.height=U.ny*U.T/U.d+'px';U.reset(hs,ver);U.i=U.j=0}}
  const U=this.U;if(U.ver===ver&&!hot&&!goal&&!this.left&&U.done.size<U.nx*U.ny){const q=this.todo(U,[0,0,U.nx,U.ny])[0];this.tile(U,q[0],q[1])}
  this.lay(v)}
 lay(v){const{W,H,top,U}=this,dpr=window.devicePixelRatio||1,full=top.all(top.see(v,W,H));if(top.s)top.put(v,W,H,3,dpr);for(const b of this.A)if(b!==top)b.s&&b.done.size&&!full&&b.ver===top.ver?b.put(v,W,H,2,dpr):b.show(0);U.s&&!full?U.put(v,W,H,1,dpr):U.show(0)}
}
