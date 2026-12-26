// Троицкий мост по настоящим размерам: отверстия от левого берега 11,4 + 43 + 53,3 + 76,4 + 96,4 + 76,4 + 53,3 + 22 + 20 + 18 м.
// Разводной пролёт у левого берега: одно крыло, неподвижная ось, четыре фермы (8 + 4 + 8 м, у оси 4,2 м), подъём до 72°.
// Крыло — отдельный кусок «развод»: шейдер поворачивает его вокруг оси, см. razvod.js. Длины в метрах вдоль моста, 0 — середина.
import {M,lerp} from './mesh.js';import {maly} from './fonari.js';export {maly};
const {PI,sin,cos,abs,min,max,ceil,floor,round,sqrt}=Math;const BX=4000,WY=-8.6,GR=0x66765c,GR2=0x7b8a6e,GRD=0x4d5a47;
// hx, hy — ось; e — шов у левого берега; t — кончик; s, n — где стоят шлагбаумы
export const RZ={hx:-265.2,hy:-2.2,e:-266.9,t:-219.44,s:-271.5,n:-213.9,max:70*PI/180,w0:-262.5,w1:-219.3};
export const PIERS=[[-277.6,-262.5],[-219.3,-201],[-147.7,-142.3],[-65.9,-60.5],[35.9,41.3],[117.7,123.1],[176.4,184.4],[206.4,210.4],[230.4,234.4]];
// шестнадцать больших канделябров, двадцать четыре малых, двадцать один столб контактной сети
export const KAND=[-264.45,-217.6,-202.8,-145,-63.2,38.6,120.4,180.4],MALY=[-284,-174.3,-116.8,-91.4,-28.4,3.7,66.8,92.2,149.7,218.4,262],LEAFL=-240.9;
export const STOLB=[-332,-309,-287,-268.6,...Array.from({length:19},(_,k)=>-210+29.5*k)],LEAFS=[-243,-221.2];
const LINE=0xeef6ff,WARM=0xffd27a;
// ── полотно ──
export function road(m,xa,xb,lf=0){const cut=[xa,xb,-296,296,-262.4];for(let x=-360;x<=360;x+=40)cut.push(x);const X=[...new Set(cut)].filter(x=>x>=xa&&x<=xb).sort((a,b)=>a-b);
 for(let i=0;i<X.length-1;i++){const a=X[i],b=X[i+1],L=b-a,c=(a+b)/2,out=abs(c)>296,gran=c<-262.5||c>184.4,zb=out?8.6:lf?8.75:8.3;
  for(const s of[-1,1]){m.set(M.ASPHALT,0x7b7a79);m.quad([a,0,s>0?zb:-.7],[L,0,0],[0,0,.7-zb],.9);
   if(out){m.set(M.STONE,0xa99f92);m.box(a,0,s>0?8.6:-8.75,b,.16,s>0?8.75:-8.6,'YzZ',.8)}
   else if(lf){// на разводном пролёте вместо гранита — сварное ограждение полметра высотой
    const z=s*8.5;m.set(M.GLOSS,0x8b9186);m.box(a,.54,z-.07,b,.62,z+.07,'yYzZ',1.2);m.box(a,.3,z-.03,b,.38,z+.03,'yYzZ',1.2);m.box(a,0,z-.12,b,.12,z+.12,'YzZ',1.2);m.quad([s>0?b:a,0,s*8.75],[-s*L,0,0],[0,.16,0],1.2);for(let x=ceil(a/1.5)*1.5;x<b;x+=1.5)m.box(x-.05,.1,z-.05,x+.05,.56,z+.05,'xXzZ',1)}
   else{m.set(M.STONE,0xa99f92);m.box(a,0,s>0?8.3:-8.75,b,.66,s>0?8.75:-8.3,'YzZ',.8);m.set(M.STONE,0x6f675d);for(let x=ceil(a/2.4)*2.4;x<b;x+=2.4)m.box(x-.008,.02,s>0?8.292:-8.758,x+.008,.665,s>0?8.758:-8.292,'YzZ',2)}
   const ze=lf&&c<-262.4?11.3:11.6;m.set(lf?M.ASPHALT:gran?M.STONE:M.CONCRETE,lf?0x77756f:gran?0xaaa196:0x9a958c);m.quad([a,.16,s>0?ze:-8.75],[L,0,0],[0,0,8.75-ze],.8)}
  m.set(M.STONE,0xa99f92);m.box(a,0,-.7,b,.22,.7,'YzZ',.9)}
 for(const t of[-1.95,1.95])for(const g of[-.76,.76]){m.set(M.CHROME,0x9ea2a4);m.quad([xa,.012,t+g+.035],[xb-xa,0,0],[0,0,-.07],4);m.set(M.SMOOTH,0x3a3835);m.quad([xa,.006,t+g+.1],[xb-xa,0,0],[0,0,-.2],4)}
 m.set(M.SMOOTH,0xe6e5e0);for(let x=-358;x<356;x+=9)if(x>xa+.1&&x+3.2<xb-.1)for(const s of[-1,1])m.quad([x,.008,s*5.6+.07],[3.2,0,0],[0,0,-.14],3)}
// ── малый канделябр: один плафон ──
// лампочка у подножия перил: светит на решётку снаружи
function foot(m,x,z,o){const s=z>0?1:-1;m.set(M.GLOSS,0x2c322a);m.box(x-.09,.18,z-.05,x+.09,.29,z+.05,'xXyzZ',1);m.set(M.EMIT,WARM,.75);m.box(x-.075,.29,z-.04,x+.075,.32,z+.04,'xXYzZ',1);m.light(x,.42,z+s*.03,WARM,1.5,.05,o)}
// ── крыло ──
const LH=RZ.t-RZ.hx;export const lineY=x=>low(x);const low=x=>{const u=(x-RZ.hx)/LH;return-.55-1.75-2.45*Math.pow(max(0,1-u),1.55)};
export function leaf(m){const O={s:0,on:'leaf'};m.begin('развод','br');m.push().T(BX,0,0);road(m,RZ.e,RZ.t,1);const a=-262.35,b=RZ.t,L=b-a;
 // низ плиты, торцы, кромка
 m.set(M.GLOSS,0x4a5745);m.quad([RZ.e,-.42,-11.3],[b-RZ.e,0,0],[0,0,22.6],1.6);m.set(M.METAL,0x4a4e4c);for(const[x,e,w]of[[b,1,11.6],[RZ.e,-1,11.3]]){const q=(y0,y1,a,b)=>m.quad([x,y0,e>0?b:a],[0,0,e*(a-b)],[0,y1-y0,0],1.4);m.set(M.METAL,0x4a4e4c);q(-.42,0,-8.75,8.75);q(-.42,.16,8.75,w);q(-.42,.16,-w,-8.75);m.set(M.STONE,0x9c9086);q(0,.22,-.7,.7)}
 for(const s of[-1,1]){m.set(M.GLOSS,GR);const z0=s>0?11.6:-11.75;m.box(a,-.5,z0,b,.2,z0+.15,'XyYzZ',1.4);m.set(M.GLOSS,0x55634e);m.quad(s>0?[a,-.42,11.3]:[b,-.42,-11.3],[s*L,0,0],[0,0,s*.4],3)}
 // гребёнка швов: у кончика накрывает зазор до опоры
 m.set(M.METAL,0x5a5f62);for(const[x,w]of[[RZ.e+.02,.3],[b-.32,.44]])m.quad([x,.013,8.74],[w,0,0],[0,0,-17.48],1.2);for(const z of[11.55,-8.8])m.quad([b-.2,.173,z],[.32,0,0],[0,0,-2.75],1.2);
 // поперечные балки и консоли тротуаров
 m.set(M.GLOSS,0x44513f);const n=16;for(let i=0;i<=n;i++){const x=lerp(a+.4,b-.25,i/n);m.box(x-.09,-1.02,-10.2,x+.09,-.42,10.2,'xXy',2);for(const s of[-1,1])m.tube([[x,-1.0,s*10.1],[x,-.46,s*11.5]],.07,4)}
 // четыре фермы
 for(const z of[-10,-2,2,10]){const out=abs(z)>9;m.set(M.GLOSS,out?GR:0x55634e);m.box(RZ.hx-1.4,-1.0,z-.19,b-.15,-.5,z+.19,'xXyzZ',2.4);const p=[];for(let k=0;k<=18;k++){const x=lerp(RZ.hx,b-.2,k/18);p.push([x,low(x),z])}m.tube(p,.2,6);
  for(let i=0;i<=n;i++){const x=lerp(a+.4,b-.25,i/n);m.tube([[x,low(x),z],[x,-.9,z]],.085,5);if(i<n){const x2=lerp(a+.4,b-.25,(i+1)/n);m.tube([[x,-.9,z],[x2,low(x2),z]],.075,5)}}
  m.tube([[RZ.hx,low(RZ.hx),z],[RZ.hx,-.6,z]],.24,6);m.tube([[RZ.hx,low(RZ.hx),z],[a+.4,-.9,z]],.12,5)}
 // связи между фермами понизу
 m.set(M.GLOSS,0x44513f);for(let i=0;i<n;i+=2){const x=lerp(a+.4,b-.25,i/n),y=lerp(a+.4,b-.25,(i+2)/n);for(const[p,q]of[[-10,-2],[2,10]]){m.tube([[x,low(x),p],[y,low(y),q]],.06,4);m.tube([[x,low(x),q],[y,low(y),p]],.06,4);m.tube([[x,low(x),p],[x,low(x),q]],.07,4)}}
 // световая линия по нижнему поясу крайних ферм
 for(const s of[-1,1]){const p=[];for(let k=0;k<=18;k++){const x=lerp(-262.2,b-.15,k/18);p.push([x,low(x)-.12,s*10.32])}m.set(M.EMIT,LINE,.39);m.tube(p,.085,5);for(let i=0;i<11;i++){const x=lerp(-260.5,b-2,i/10);m.light(x,low(x)-.35,s*10.7,LINE,7,.2,O)}}
 // решётка: стойки, пояса, косая сетка
 for(const s of[-1,1]){const z=s*11.45,k=round(L/1.2);m.set(M.GLOSS,GR2);for(const[y,r]of[[.26,.022],[.74,.016],[1.28,.034]])m.tube([[a,y,z],[b-.05,y,z]],r,5);for(let i=0;i<=k;i++){const x=a+(L-.08)*i/k,w=(L-.08)/k;m.box(x-.028,.16,z-.028,x+.028,1.28,z+.028,'xXzZ',2);if(i<k)for(const[y0,y1]of[[.26,.74],[.74,1.28]]){m.tube([[x,y0,z],[x+w,y1,z]],.009,3);m.tube([[x,y1,z],[x+w,y0,z]],.009,3)}}
  for(let x=a+1;x<b-.4;x+=2.4)foot(m,x,s*11.66,O);maly(m,LEAFL,s*11.4,O)}
 for(const x of LEAFS)stolb(m,x);wires(m,LEAFS[0],LEAFS[1]);m.pop();m.end();
 // съёмный провод у оси и у кончика: пока мост разведён, его нет
 m.begin('развод провод','br');m.push().T(BX,0,0);wires(m,-268.6,LEAFS[0]);wires(m,LEAFS[1],-210);m.pop();m.end()}
// ── столб контактной сети: мачта с реей на разделительной полосе ──
export function stolb(m,x){m.push().T(x,.22,0);m.set(M.GLOSS,GR);m.lathe([[.24,0],[.24,.12],[.17,.2],[.15,.9],[.1,1.1],[.085,5.4],[.14,5.55],[.07,5.7],[.05,7.4],[.12,7.5],[.16,7.75],[.11,8.0],[.06,8.1],[.08,8.25],[0,8.6]],9);for(const s of[-1,1]){const p=[];for(let i=0;i<=8;i++){const t=i/8;p.push([0,5.95+.18*sin(t*PI),s*(.08+2.7*t)])}m.tube(p,.032,5);const q=[];for(let i=0;i<=8;i++){const t=i/8;q.push([0,5.2+.72*sqrt(t),s*(.08+1.9*t)])}m.tube(q,.02,4);for(let k=0;k<2;k++){const c=[];for(let i=0;i<8;i++){const g=i/8*2*PI;c.push([0,5.62+k*.12+sin(g)*.12,s*(.5+k*.62)+cos(g)*.14])}m.tube(c,.014,3,true)}m.set(M.METAL,0x23261f);m.tube([[0,5.95,s*2.6],[0,5.75,s*1.9]],.012,3);m.set(M.GLOSS,GR)}m.pop()}
export function wires(m,a,b){m.set(M.METAL,0x15171a);for(const s of[-1,1]){const q=[];for(let k=0;k<=6;k++)q.push([lerp(a,b,k/6),6.05+.5*(k/3-1)**2,s*1.95]);m.tube([[a,5.62,s*1.95],[b,5.62,s*1.95]],.011,3);m.tube(q,.009,3)}}
// ── гранит ──
// стена между кривыми низа и верха, смотрит вдоль z на s
function wall(m,xs,lo,hi,z,s,t=1.3){const n=xs.length-1,f=typeof lo==='function'?lo:()=>lo,g=typeof hi==='function'?hi:()=>hi,h=max(...xs.map(x=>g(x)-f(x))),k=max(1,ceil(h/t)),b=m.n;for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){const x=xs[i],y=lerp(f(x),g(x),j/k);m.v(x,y,z,0,0,s,s*x,y)}for(let j=0;j<k;j++)for(let i=0;i<n;i++){const c=b+j*(n+1)+i,d=c+n+1;s>0?(m.tri(c,c+1,d+1),m.tri(c,d+1,d)):(m.tri(c,d+1,c+1),m.tri(c,d,d+1))}}
const span=(a,b,t=1.3)=>{const n=max(1,ceil((b-a)/t));return Array.from({length:n+1},(_,i)=>lerp(a,b,i/n))};
const bow=(a,b,n=18)=>Array.from({length:n+1},(_,i)=>a+(b-a)*(1-cos(PI*i/n))/2);
// каменный свод через весь мост
function vault(m,a,b,sp,cr,W,c){const P=bow(a,b),y=x=>{const u=(x-a)/(b-a)*2-1;return sp+(cr-sp)*sqrt(max(0,1-u*u))};m.set(M.STONE,c);for(const s of[-1,1]){wall(m,P,y,-.35,s*W,s);m.set(M.STONE,0x9b9187);wall(m,P,y,x=>min(-.36,y(x)+.62),s*(W+.05),s,.7);m.set(M.STONE,c)}
 m.set(M.STONE,0x7b736a);for(let i=0;i<P.length-1;i++)m.quad([P[i],y(P[i]),-W],[P[i+1]-P[i],y(P[i+1])-y(P[i]),0],[0,0,2*W],3);m.quad([a,WY-1,W],[0,0,-2*W],[0,sp-WY+1,0],3);m.quad([b,WY-1,-W],[0,0,2*W],[0,sp-WY+1,0],3)}
const block=(m,a,b,y0,y1,z0,z1,f,t=1.3)=>{for(const s of[-1,1])m.box(a,y0,s>0?z0:-z1,b,y1,s>0?z1:-z0,f.replace('O',s>0?'Z':'z').replace('I',s>0?'z':'Z'),t)};
// парапет с тумбами
function parapet(m,a,b){m.set(M.STONE,0xa79a90);block(m,a,b,.16,1.18,11.32,11.88,'xXIO');m.set(M.STONE,0xb2a69b);block(m,a,b,1.18,1.32,11.24,11.98,'xXyYIO');for(let x=a+.3;x<b;x+=5.4)block(m,x-.32,x+.32,.16,1.34,11.22,12.0,'xXYIO',1);m.set(M.STONE,0x9c9086);block(m,a,b,-.42,.16,11.6,12.62,'xXyYO',1.4)}
// тумба под большим канделябром
const pylon=(m,a,b)=>{m.set(M.STONE,0xa79a90);block(m,a,b,-.42,1.3,11.06,12.62,'xXIO');m.set(M.STONE,0xb2a69b);block(m,a-.06,b+.06,1.3,1.44,11.0,12.7,'xXyYIO')};
export function opory(m){m.begin('мост опоры','br');m.push().T(BX,0,0);const W=12.4,S1=0x8d8378,[p1,p2]=PIERS,Y0=WY-1;
 // левобережный пролёт: гранит, пологий свод, за ним бык с осью крыла
 vault(m,-289,-277.6,-7.3,-3.0,W,S1);m.set(M.STONE,S1);for(const s of[-1,1]){wall(m,span(-291.4,-289),Y0,-.35,s*W,s);wall(m,span(p1[0],p1[1]),Y0,-.35,s*W,s)}
 m.set(M.STONE,0x988d82);for(const x of[-277.5,-270.7,-263.7])block(m,x,x+1.1,Y0,-.42,W,W+.24,'xXO');m.set(M.STONE,0x7d756b);block(m,p1[0]-.1,p1[1]+.12,Y0,-7.1,W,W+.42,'xXYO');
 // лицо быка к проёму: понизу стена, выше щель, куда уходит хвост крыла
 m.set(M.STONE,0x978d83);m.quad([p1[1],Y0,W],[0,0,-2*W],[0,4.3,0],1.4);for(const s of[-1,1])m.quad([p1[1],-5.3,s>0?W:-10.9],[0,0,10.9-W],[0,5.46,0],1.3);m.set(M.CONCRETE,0x4a4844);m.quad([-271,-5.3,10.9],[8.5,0,0],[0,0,-21.8],2.2);m.quad([-271,-5.3,10.9],[0,0,-21.8],[0,5,0],2.2);m.quad([-271,-5.3,-10.9],[8.5,0,0],[0,5.1,0],2.2);m.quad([p1[1],-5.3,10.9],[-8.5,0,0],[0,5.1,0],2.2);m.quad([-271,-.3,-10.9],[4.05,0,0],[0,0,21.8],2.2);
 m.set(M.METAL,0x54595a);m.quad([RZ.e-.02,-.3,W-1],[0,0,2-2*W],[0,.3,0],1.4);
 for(const s of[-1,1]){m.set(M.GLOSS,0x2b2e2c);m.box(-262.4,-3.2,s*11.5-.25,-262.1,-2.8,s*11.5+.25,'xXyYzZ',1);m.set(M.EMIT,0xf4f8ff,.39);m.quad([-262.09,-3.15,s*11.5+.2],[0,0,-.4],[0,.3,0],1);m.light(-261.6,-3.0,s*11.5,0xeaf2ff,34,.2)}
 // бык за проёмом: стенка с филёнками, по три прожектора у воды
 m.set(M.CONCRETE,0x9a9288);for(const s of[-1,1])wall(m,span(p2[0],p2[1]),Y0,-.35,s*W,s);m.quad([p2[0],Y0,-W],[0,0,2*W],[0,9.2,0],1.4);m.quad([p2[1],Y0,W],[0,0,-2*W],[0,8.4,0],1.4);m.set(M.STONE,0x8b8177);block(m,p2[0]-.12,p2[1],Y0,-7.0,W,W+.5,'xXYO');m.set(M.STONE,0x9b9086);for(const x of[p2[0],-213.8,-207.9,p2[1]-1.1])block(m,x,x+1.1,-7,-.42,W,W+.22,'xXO');m.set(M.STONE,0x9c9086);block(m,p2[0],p2[1],-.42,.16,11.6,12.62,'xXyYO',1.4);
 for(const x of[-215.6,-210.3,-205])for(const s of[-1,1]){m.set(M.GLOSS,0x2b2e2c);m.box(x-.28,-7.0,s*12.72-.12,x+.28,-6.72,s*12.72+.12,'xXzZ',1);m.set(M.EMIT,0xffe9c4,.39);m.quad([x-.24,-6.71,s*12.72+.1],[.48,0,0],[0,0,-.2],1);m.light(x,-6.45,s*12.95,0xffe2b4,30,.16)}
 m.set(M.STONE,0x877d73);for(const s of[-1,1]){m.push().T(-203.4,Y0,s*W);m.lathe([[2.4,0],[2.4,2.6],[1.9,3.2],[1.0,3.4],[0,3.45]],14);m.pop()}
 pylon(m,-266.2,-262.62);pylon(m,-219.24,-215.96);pylon(m,-204.44,-201.16);parapet(m,-291.4,-266.2);
 // скамьи вдоль парапетов устоя
 m.set(M.STONE,0xb0a498);for(const x of[-288.6,-282.8]){block(m,x,x+3.6,.5,.62,10.72,11.24,'xXyYI',.9);for(const q of[.3,3.0])block(m,x+q,x+q+.3,.16,.5,10.8,11.24,'xXI',.9)}
 // речные быки: гранит у воды, выше литой пилон под канделябр
 for(let i=2;i<6;i++){const c=(PIERS[i][0]+PIERS[i][1])/2;m.set(M.STONE,S1);m.box(c-2.7,Y0,-W,c+2.7,-6.3,W,'xXY',2);for(const s of[-1,1]){m.set(M.STONE,S1);m.push().T(c,Y0,s*W);m.lathe([[2.7,0],[2.7,2.5],[2.2,3.1],[1.2,3.35],[0,3.45]],14);m.pop();m.set(M.GLOSS,0x5d6b55)}block(m,c-1.5,c+1.5,-6.3,-1.1,10.4,12.2,'xXO',1.6);m.set(M.GLOSS,GR2);block(m,c-1.75,c+1.75,-1.1,-.42,10.4,12.45,'xXyO',1.6);block(m,c-1.7,c+1.7,-6.3,-5.7,10.4,12.4,'xXYO',1.6);m.set(M.GLOSS,0x6d7a55);for(const s of[-1,1]){m.push().T(c,-3.2,s*12.22).S(1,1.25,.35);m.sphere(0,0,0,.72,12);m.pop()}m.set(M.STONE,0x6f675e);m.box(c-1.2,-6.3,-10.4,c+1.2,-1.0,10.4,'xX',2.6)}
 // каменная аркада правого берега
 const a7=PIERS[6][0],R=[[184.4,206.4],[210.4,230.4],[234.4,252.4]];m.set(M.STONE,S1);for(const s of[-1,1])for(const[a,b]of[[a7,184.4],[206.4,210.4],[230.4,234.4],[252.4,291.4]])wall(m,span(a,b),Y0,-.35,s*W,s);m.quad([a7,Y0,-W],[0,0,2*W],[0,8.6,0],1.6);for(const[a,b]of R)vault(m,a,b,-7.4,-2.3,W,S1);m.set(M.STONE,0x877d73);for(const[x,r]of[[180.4,3.6],[208.4,1.8],[232.4,1.8]])for(const s of[-1,1]){m.push().T(x,Y0,s*W);m.lathe([[r,0],[r,2.5],[r*.8,3.1],[r*.4,3.35],[0,3.45]],14);m.pop()}
 pylon(m,178.7,182.1);parapet(m,184.4,291.4);m.set(M.STONE,0x9c9086);block(m,a7,184.4,-.42,.16,11.6,12.62,'xXyYO',1.4);
 // стык устоев с набережной
 m.set(M.STONE,0x978d83);for(const e of[-1,1])block(m,e*291.4-.5,e*291.4+.5,Y0,1.1,11.9,14.5,'xXYO',1.4);
 m.pop();m.end()}
// ── пять металлических пролётов: сквозные фермы с криволинейным нижним поясом, по нему белая линия ──
export function fermy(m){m.begin('мост фермы','br');m.push().T(BX,0,0);
 for(let i=1;i<6;i++){const a=PIERS[i][1],b=PIERS[i+1][0],L=b-a,n=round(L/2.66),y=x=>{const u=(x-a)/L*2-1;return-2.05-5.0*u*u};
  m.set(M.GLOSS,0x414d3c);m.quad([a,-1.05,-11.6],[L,0,0],[0,0,23.2],6);
  for(const z of[-11.2,-6.7,-2.2,2.2,6.7,11.2]){const o=abs(z)>11;m.set(M.GLOSS,o?0x5b6953:GRD);const p=[];for(let k=0;k<=24;k++){const x=lerp(a,b,k/24);p.push([x,y(x),z])}m.tube(p,o?.21:.17,6);if(o)m.box(a,-1.5,z-.16,b,-1.05,z+.16,'yzZ',5);for(let k=1;k<n;k++){const x=lerp(a,b,k/n);m.tube([[x,y(x),z],[x,-1.05,z]],o?.075:.06,4);if(o){const q=k<n/2?1:-1,x2=x+q*L/n;m.tube([[x,-1.3,z],[x2,y(x2),z]],.05,4)}}}
  for(const s of[-1,1]){m.set(M.GLOSS,GR);m.box(a,-1.05,s>0?11.6:-11.85,b,.2,s>0?11.85:-11.6,'yYzZ',1.4);m.set(M.EMIT,LINE,.39);const p=[];for(let k=0;k<=24;k++){const x=lerp(a+.4,b-.4,k/24);p.push([x,y(x)-.08,s*11.5])}m.tube(p,.075,5);const k=round(L/4.4);for(let j=0;j<k;j++){const x=lerp(a,b,(j+.5)/k);m.light(x,y(x)-.2,s*11.75,LINE,6,.2)}}}
 m.pop();m.end()}
// лампы у подножия чугунных перил
export const feet=(m,xs)=>{for(const x of xs)for(const s of[-1,1])foot(m,x,s*11.66)};
// ── берега: линия гранита по обеим сторонам реки, земля кончается ровно у стенки ──
export const BANK={S:[[-930,-1500],[-900,-1420],[-705,-937],[-500,-480],[-318,-245],[-307,-151],[-300,-60],[-291,-14],[-291,14],[-300,60],[-250,480],[-150,960],[-80,1400],[40,1900]],N:[[590,-543],[574,-373],[555,-297],[528,-219],[505,-170],[487,-145],[461,-131],[320,-106],[305,-92],[300,-60],[291,-14],[291,14],[300,60],[318,300],[392,520],[560,820],[760,1200],[812,1300]]},NEAR=110;
export const bank=(P,z)=>{let i=0;while(i<P.length-2&&z>P[i+1][1])i++;const[a,b]=[P[i],P[i+1]];return a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1])};
// лист земли: строки по z, в каждой строке свои x
function sheet(m,zs,f,y){const b=m.n;let W=0;for(const z of zs){const X=f(z);W=X.length;for(const x of X)m.v(x,y.call?y(x):y,z,0,1,0,x,z)}for(let j=0;j<zs.length-1;j++)for(let i=0;i<W-1;i++){const a=b+j*W+i;m.tri(a,a+W,a+W+1);m.tri(a,a+W+1,a+1)}}
const rows=(P,z0,z1,d)=>[...new Set([z0,z1,...P.map(p=>p[1]),...Array.from({length:floor((z1-z0)/d)},(_,i)=>z0+(i+1)*d)])].filter(z=>z>=z0&&z<=z1).sort((a,b)=>a-b),TT=[0,.3,.55,.75,.88,.95,1];
export function landS(m){const S=BANK.S;m.set(M.ASPHALT,0x807e7a);for(const[a,b,k]of[[-1500,-NEAR,0],[-NEAR,NEAR,'п'],[NEAR,1900,0]])sheet(m,rows(S,a,b,60),z=>TT.map(t=>lerp(-1500,k?-440:bank(S,z),t)),-.05);for(const s of[-1,1])sheet(m,(s>0?rows(S,11.7,NEAR,3.5):rows(S,-NEAR,-11.7,3.5)),z=>{const x=bank(S,z);return Array.from({length:24},(_,i)=>lerp(-440,x,i/23))},.06);sheet(m,[-11.7,-6,0,6,11.7],()=>Array.from({length:16},(_,i)=>lerp(-440,-360,i/15)),(x)=>x>-361?0:.06)}
// набережная у моста: отсюда смотрят разводку. Стенка с валиком, парапет из блоков, гранитный тротуар, фонари у проезжей части
export function embank(m){const L0=[];m.begin('набережная у моста','br');m.push().T(BX,0,0);
 for(const s of[-1,1]){const P=[[-291,14*s],[-300,60*s],[bank(BANK.S,NEAR*s),NEAR*s]];let run=0;for(let i=0;i<2;i++){const[a,b]=[P[i],P[i+1]],L=Math.hypot(b[0]-a[0],b[1]-a[1]);m.push().T(a[0],0,a[1]).RY(-Math.atan2(b[1]-a[1],b[0]-a[0]));
  // r — сторона реки в осях отрезка
  const r=-s,bx=(x0,x1,y0,y1,o0,o1,f,t=1.4)=>m.box(x0,y0,min(r*o0,r*o1),x1,y1,max(r*o0,r*o1),f.replace('R',r>0?'Z':'z').replace('L',r>0?'z':'Z'),t);
  m.set(M.STONE,0x8f8a85);bx(0,L,WY-1,-.45,0,.36,'R',2.2);m.set(M.STONE,0xa8a29c);bx(0,L,-.62,-.4,.3,.5,'RYy',2);m.tube([[0,-.2,r*.4],[L,-.2,r*.4]],.17,8);bx(0,L,0,1.08,-.33,.33,'RLY',1.4);
  m.set(M.STONE,0x6f6a64);for(let x=1.1;x<L;x+=2.2)bx(x-.008,x+.008,.02,1.084,-.334,.334,'RLY',2);
  m.set(M.STONE,0xaea79f);for(let x=(i?5:9);x<L-2;x+=13.2)bx(x-.5,x+.5,0,1.17,-.41,.41,'RLYxX',1);
  // тротуар и поребрик
  m.set(M.STONE,0xa39c92);{const o0=-3.62,q=r*o0;m.quad(r>0?[0,.16,-.33]:[0,.16,3.62],[L,0,0],[0,0,-3.29],1.6)}m.set(M.STONE,0xb5ada2);bx(0,L,-.02,.165,-3.8,-3.6,'LYxX',1.6);
  m.pop();
  // фонари
  const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L;for(let x=i?14:16;x<L;x+=27){const o=-3.3*r,X=a[0]+ux*x-uz*o,Z=a[1]+uz*x+ux*o;m.push().T(X,0,Z).S(1.22);maly(m,0,0);m.pop();L0.push([X,Z])}}
  // угол у обелиска: тротуар моста сходится с тротуаром набережной
  const z0=min(11.6*s,14.7*s),z1=max(11.6*s,14.7*s);m.set(M.STONE,0xa39c92);m.quad([-298.4,.158,z1],[7.4,0,0],[0,0,z0-z1],1.6);m.set(M.STONE,0xb5ada2);m.box(-298.58,-.02,z0,-298.38,.163,z1,'xYXzZ',1.6);m.box(-298.58,-.02,s*14.7-.1,-294.6,.163,s*14.7+.1,'xYzZ',1.6);m.box(-360,-.02,s*11.68-.09,-298.4,.163,s*11.68+.09,'YzZ',1.6)}
 for(const s of[-1,1])for(const z of[17,24,31,38,48,60])m.probe(bank(BANK.S,z*s)-1.6,1.3,z*s);
 m.pop();m.end();return L0}
