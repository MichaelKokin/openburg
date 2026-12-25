// Троицкий мост и панорама Невы. Мост и ограда — по панорамам 2018–2021 годов; дальние берега — силуэты,
// расставленные по настоящим координатам (x — вдоль моста на север, z<0 — запад, к Стрелке).
import {M,rng,hex,mixc,lerp,arc} from './mesh.js';import {A} from './atlas.js';import {farRow as row,car,tree,FZ,windowUnit} from './city.js';import {CARS} from './street.js';import {LBOX,LCIRC} from './liteyny.js';
import {candel} from './fonari.js';import {RZ,PIERS,KAND,MALY,LEAFL,STOLB,road,leaf,fermy,opory,maly,stolb,wires,feet,landS,landN,embank,NEAR} from './razvod_geo.js';const {min,max,abs}=Math;
export const BX=4000,WY=-8.6,BL=291;const PI=Math.PI,sin=Math.sin,cos=Math.cos,GR=0x66765c,GR2=0x7b8a6e;
const WH=[1,1,1];
// ─── перила: звено 2.9 м ───
function panel(m,x,z){m.push().T(x,.16,z);const L=2.9;m.set(M.GLOSS,GR);const r=(y,t)=>m.tube([[0,y,0],[L,y,0]],t,4);r(1.12,.045);r(.86,.02);r(.1,.024);
 for(let i=0;i<7;i++){const a=.29+i*.387,p=[];for(let k=0;k<=9;k++){const g=k/9*PI*1.75+(i%2?PI:0);p.push([a+cos(g)*.105*(1-.045*k),.985+sin(g)*.1*(1-.045*k),0])}m.tube(p,.013,3)}
 for(let i=0;i<=8;i++){const a=.16+i*.3225;m.tube([[a,.1,0],[a,.62,0]],.011,3);if(i<8){const p=[];for(let k=0;k<=5;k++){const g=PI*k/5;p.push([a+.161-cos(g)*.161,.62+sin(g)*.2,0])}m.tube(p,.012,3);if(i%2===0){const q=[];for(let k=0;k<7;k++){const g=k/7*2*PI;q.push([a+.161+cos(g)*.085,.34+sin(g)*.13,0])}m.tube(q,.01,3,true)}}}
 m.set(M.GLOSS,GR2);m.box(-.075,0,-.07,.075,1.16,.07,'xXzZ',3);m.box(-.1,1.16,-.095,.1,1.22,.095,'xXYzZ',3);m.box(-.1,0,-.095,.1,.12,.095,'xXYzZ',3);m.push().T(0,1.22,0);m.lathe([[.05,0],[.08,.06],[.05,.13],[0,.16]],7);m.pop();m.pop()}
// ─── канделябр на чугунном пьедестале ───
// ─── ростральный обелиск у южного въезда ───
function obelisk(m,x,z){const h0=6.92,h1=14;m.push().T(x,0,z);m.set(M.STONE,0xa58f86);m.box(-1.5,0,-1.5,1.5,.6,1.5,'xXYzZ',1);m.box(-1.15,.6,-1.15,1.15,3.3,1.15,'xXzZ',1);m.set(M.STONE,0xb29b90);m.box(-1.3,3.3,-1.3,1.3,3.67,1.3,'xXyYzZ',1);m.box(-1,3.67,-1,1,4,1,'xXYzZ',1);m.set(M.STONE,0xa58f86);m.box(-.86,4,-.86,.86,6.7,.86,'xXzZ',1);m.set(M.STONE,0xb29b90);m.box(-.96,6.7,-.96,.96,h0,.96,'xXyYzZ',1);
 for(const[a,b,c,d]of[[-1,1,1,1],[1,1,1,-1],[1,-1,-1,-1],[-1,-1,-1,1]]){const r0=.65,r1=.43,n=m.n,N=a===c?[a,0,0]:[0,0,b],K=7;for(let k=0;k<=K;k++){const t=k/K,q=r0+(r1-r0)*t,y=h0+(h1-h0)*t;m.v(a*q,y,b*q,...N,.65-q,y);m.v(c*q,y,d*q,...N,.65+q,y)}for(let k=0;k<K;k++){const e=n+k*2;m.tri(e,e+1,e+3);m.tri(e,e+3,e+2)}}
 for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]]){m.set(M.COPPER,0x6d5a34);const g=Math.atan2(a,c);m.push().RY(g);m.push().T(0,6.25,.86).RX(1.2);m.lathe([[.34,-.3],[.4,.05],[.28,.45],[.1,.85],[0,.9]],8);m.pop();m.tube([[0,6.5,.95],[0,6.42,1.4],[0,6.62,1.85],[0,7.1,2.08],[0,7.42,2.1]],.055,6);
  // волюта на углу среднего блока
  m.push().RY(PI/4);m.tube([[0,5.7,1.2],[0,6.3,1.34],[0,6.85,1.3],[0,7.15,1.1],[0,7.0,.95]],t=>.11-.03*t,6);m.pop();
  m.push().T(0,7.42,2.1);m.lathe([[.05,-.06],[.15,.03],[.19,.1]],10);m.set(M.EMIT,0xffe9c6,.95);m.sphere(0,.3,0,.23,12);m.set(M.GLOSS,GR2);m.lathe([[.24,.35],[.27,.42],[.18,.55],[.08,.64],[.1,.7],[0,.88]],10);m.pop();m.light(0,7.75,2.1,0xffcf94,24,.23);m.pop()}
 m.push().T(0,h1,0);m.lathe([[.55,0],[.6,.15],[.3,.3],[.36,.6],[.2,.85],[0,1.0]],10);m.set(M.COPPER,0xd6a648);m.sphere(0,1.25,0,.26,10);for(const s of[-1,1]){m.tube([[0,1.3,0],[s*.5,1.75,0],[s*.75,1.25,0]],t=>.14*(1-t*.7),5);m.tube([[0,1.4,0],[s*.13,1.85,0],[s*.26,1.88,0]],.06,5)}m.pop();m.pop()}
// ─── полотно, пролёты, перила, фонари: размеры и разводное крыло — в razvod_geo.js ───
function deck(m){const sec=(n,f)=>{m.begin(n,'br');m.push().T(BX,0,0);f();m.pop();m.end()};
 sec('мост полотно',()=>{road(m,-360,RZ.e-.02);road(m,RZ.w1,360);
  // торцы у разводного проёма и швы на опорах
  for(const[x,s]of[[RZ.e-.02,1],[RZ.w1,-1]]){const q=(y0,y1,a,b)=>m.quad([x,y0,s>0?b:a],[0,0,s*(a-b)],[0,y1-y0,0],1.4);m.set(M.METAL,0x4a4e4c);q(-.42,0,-8.3,8.3);m.set(M.STONE,0x9c9086);q(0,.22,-.7,.7);for(const e of[-1,1]){q(-.42,.16,min(e*8.75,e*11.6),max(e*8.75,e*11.6));q(0,.66,min(e*8.3,e*8.75),max(e*8.3,e*8.75))}}
  m.set(M.METAL,0x43474a);for(const[a,b]of PIERS.slice(1))for(const x of[a+.3,b-.3])m.box(x-.12,0,-8.3,x+.12,.012,8.3,'Y',2)});
 leaf(m);fermy(m);opory(m);for(const[x,z]of embank(m))LCIRC.push([BX+x,z,.24]);
 for(let c=0;c<7;c++)sec('перила '+c,()=>{for(const z of[-11.45,11.45])for(let i=0;i<20;i++)panel(m,-219.3+(c*20+i)*2.8836,z)});
 sec('мост фонари',()=>{for(const x of KAND)for(const s of[-1,1]){const g=x<-200||x>180;candel(m,x,g?1.44:.16,s*(g?11.8:11.4));if(!g)LCIRC.push([BX+x,s*11.4,.75])}for(const x of MALY)for(const s of[-1,1]){const g=x<-200||x>200;maly(m,x,s*(g?11.6:11.4));if(!g)LCIRC.push([BX+x,s*11.4,.12])}for(const s of[-1,1])LCIRC.push([BX+LEAFL,s*11.4,.12]);
  for(const x of STOLB)stolb(m,x);for(const z of[-14.2,14.2])obelisk(m,-296,z);wires(m,-360,-332);for(let i=0;i<STOLB.length-1;i++)if(i!==3)wires(m,STOLB[i],STOLB[i+1]);wires(m,STOLB[STOLB.length-1],360);
  feet(m,Array.from({length:140},(_,i)=>-217.86+i*2.8836).filter(x=>!KAND.some(k=>abs(k-x)<1.8)));
  for(let x=-280;x<=280;x+=8)for(const q of[-10.1,-5.5,5.5,10.1])m.probe(x,1.3,q);for(let x=-280;x<=280;x+=20)m.probe(x,1.6,1.95);for(const x of[-300,-312,-328])for(const z of[-34,-20,-9,9,20,34])m.probe(x,1.3,z)});
 // граница прохода: гранитные парапеты, тумбы, скамьи
 for(const[a,b,z]of[[-296,-262.4,11.24],[184.4,296,11.24],[178.7,182.2,11],[-219.3,-215.9,11],[-204.5,-201.1,11],[-288.6,-285,10.72],[-282.8,-279.2,10.72]])LBOX.push([BX+a,z,BX+b,13],[BX+a,-13,BX+b,-z])}
// ─── силуэтные дома вдоль берега ───
// колоннада с фронтоном
function portico(m,x0,x1,y0,y1,z,n,c=0xf4f0e4){m.set(M.PLASTER,c);for(let i=0;i<n;i++){m.push().T(lerp(x0+1,x1-1,i/(n-1)),y0,z);const h=y1-y0;m.lathe([[h*.055,0],[h*.05,h*.95],[h*.065,h]],7);m.pop()}m.box(x0,y1,z-1.4,x1,y1+(y1-y0)*.14,z+1.2,'xXyYZ',30)}
const ped=(m,x0,x1,y,h,z,c)=>{m.set(M.PLASTER,c);m.fan([[x0,y],[x1,y],[(x0+x1)/2,y+h]],z)};
const gold=(m,y0,y1,r,k=8)=>{m.set(M.COPPER,0xe2ab3c);m.lathe([[r,y0],[r*.62,lerp(y0,y1,.25)],[r*.3,lerp(y0,y1,.6)],[.12,y1]],k)};
// ─── Петропавловская крепость ───
function fortress(m,R){m.begin('Петропавловка','br');m.push().T(BX,0,0);const G=0x9d8d84,RD=0xa4553f,top=4.2,B=WY;
 // план стен по берегу: от Нарышкина бастиона к Государеву (ближнему к мосту)
 const P=[[262,-905,G],[206,-850,G],[196,-800,G],[232,-770,G],[226,-600,G],[222,-440,RD],[190,-415,RD],[202,-352,RD],[262,-318,RD],[330,-330,RD]];
 for(let i=0;i<P.length-1;i++){const[ax,az,c]=P[i],[bx,bz]=P[i+1],L=Math.hypot(bx-ax,bz-az);m.push().T(ax,B,az).RY(-Math.atan2(bz-az,bx-ax));
  // стена чуть завалена назад, наверху каменный валик и зелёная кровля
  const H=top-B,n=Math.max(1,Math.round(L/16));for(let k=0;k<n;k++){m.set(c===G?M.STONE:M.BRICK,mixc(hex(c),[0,0,0],R()*.09));m.quad([k*L/n,0,1.6],[L/n,0,0],[0,H-1.3,-1.4],8)}m.set(M.STONE,0xb9aca0);m.box(-.2,H-1.35,-.6,L+.2,H-1.0,.55,'yYZ',24);m.set(c===G?M.STONE:M.BRICK,c);m.quad([0,H-1.0,.15],[L,0,0],[0,1.3,0],16);m.set(M.STONE,0x8b7f76);m.quad([0,0,2.0],[L,0,0],[0,2.2,-.2],24);m.set(M.ROOF,0x6d7a70);m.quad([-.2,H+.3,.3],[L+.4,0,0],[0,1.0,-5],20);m.set(M.GRASS,0x6f8f4a);m.quad([0,H-.2,-4],[L,0,0],[0,0,-34],30);m.pop();
  // гранёные башенки-«бартизаны» на углах
  if([1,2,6,7].includes(i)){m.push().T(ax,B+top-B-1.2,az);m.set(M.STONE,0xb5a69a);m.lathe([[.3,-1.6],[1.4,0],[1.4,2.6],[1.6,2.8]],8);m.set(M.ROOF,0x5d6b62);m.lathe([[1.65,2.8],[1.0,3.5],[.2,4.0],[0,4.8]],8);m.pop()}}
 // Невские ворота с причалом
 m.push().T(228,B,-640).RY(-PI/2);m.set(M.STONE,0xc9beb0);m.box(-7,0,0,7,13.6,2.6,'xXYZ',4);m.set(M.SMOOTH,0x1a1714);m.fan([[-2.2,0],[2.2,0],[2.2,6],...arc(0,6,2.2,.3,PI-.3,6),[-2.2,6]],2.7);m.pop();m.push().T(228,B,-640).RY(-PI/2);portico(m,-7,7,1,10.6,4,4,0xc4b8a9);ped(m,-7.6,7.6,12,3,4.6,0xc9beb0);m.set(M.STONE,0xa89c90);m.box(-6,0,2,6,1.5,22,'xXYZ',6);m.pop();
 // пляж под стеной
 m.set(M.CONCRETE,0xc4b492);for(const[a,b]of[[-900,-700],[-600,-420]]){const s=m.n;m.quad([236,B+1.2,b],[0,0,a-b],[-46,-1.5,0],30)}
 // флажная башня
 m.push().T(232,top,-815);m.set(M.PLASTER,0xc9beb0);m.lathe([[3.6,0],[3.6,6],[4,6.4]],10);m.set(M.METAL,0xd8d4c8);m.tube([[0,6,0],[0,22,0]],.16,5);m.set(M.LEATHER,0xf0eee8);m.quad([0,18.6,0],[0,0,4.6],[0,3,0],6);m.quad([0,18.6,4.6],[0,0,-4.6],[0,3,0],6);m.pop();
 // собор: корпус, колокольня, шпиль 122.5 м
 m.push().T(294,0,-545).RY(-PI/2+.22);const Y=0xdcb868,W=0xf2ead6;m.set(M.PLASTER,Y);m.box(-14,0,-58,14,16,0,'xXzZ',8);m.set(M.PLASTER,W);m.box(-14.6,16,-58.6,14.6,17.4,.6,'xXyzZ',30);for(let k=0;k<9;k++)for(const s of[-1,1]){m.box(s*14-.35,0,-4-k*6.4,s*14+.35,16,-3-k*6.4,'xXzZ',20);m.set(M.GLOSS,0x2a3038);m.quad(s>0?[14.1,4,-6-k*6.4]:[-14.1,4,-8.6-k*6.4],[0,0,s>0?-2.6:2.6],[0,7.5,0],20);m.set(M.PLASTER,W)}m.set(M.ROOF,0x5d6f66);m.quad([-14.6,17.4,.6],[0,0,0.001],[14.6,6,0],30);for(const s of[-1,1]){s>0?m.quad([14.6,17.4,.6],[0,0,-59],[-14.6,6,0],30):m.quad([-14.6,17.4,-58.4],[0,0,59],[14.6,6,0],30)}m.set(M.PLASTER,Y);m.fan([[-14.6,17.4],[14.6,17.4],[0,23.4]],.5);
 // купол над алтарём
 m.push().T(0,20,-46);m.set(M.PLASTER,W);m.lathe([[5,0],[5,9]],12);m.set(M.ROOF,0x3f4a4c);m.lathe([[5.4,9],[5.6,11],[4,14.2],[1.4,16],[1.2,18]],14);m.set(M.COPPER,0xe2ab3c);m.lathe([[1.5,18],[1.7,19.3],[.5,21],[.1,24]],10);m.pop();
 const tier=(w,y0,y1,c)=>{m.set(M.PLASTER,c);m.box(-w,y0,-w*2,w,y1,0,'xXzZ',10);m.set(M.PLASTER,W);m.box(-w-.7,y1-.9,-w*2-.7,w+.7,y1,.7,'xXyYzZ',30);for(const x of[-w+.7,-w*.38,w*.38,w-.7])m.box(x-.5,y0,0,x+.5,y1-.9,.45,'xXZ',30);m.set(M.GLOSS,0x23282d);m.fan([[-w*.24,y0+(y1-y0)*.2],[w*.24,y0+(y1-y0)*.2],...arc(0,y0+(y1-y0)*.66,w*.24,0,PI,6)],.1)};
 m.push().T(0,0,3);tier(11,0,18.5,Y);tier(7.6,18.5,29.5,Y);tier(5.7,29.5,42,Y);for(const s of[-1,1]){m.set(M.PLASTER,W);const p=[];for(let k=0;k<=8;k++){const t=k/8;p.push([s*lerp(11,6,1-(1-t)**2),lerp(19,30,t*t),0])}m.tube(p,.9,5)}
 m.push().T(0,42,-5.7);m.set(M.PLASTER,Y);m.lathe([[5.6,0],[5.4,2],[4.2,8.5]],8);m.set(M.COPPER,0xd9a238);m.lathe([[5.8,1.6],[5.5,4.4],[4.0,7.6],[3.3,9.4]],8);m.set(M.PLASTER,W);m.lathe([[2.9,9.2],[2.9,17],[3.5,17.6]],8);for(let k=0;k<8;k++){const g=k*PI/4+PI/8;m.set(M.GLOSS,0x23282d);m.push().RY(g).T(0,0,2.72);m.quad([-.55,10.5,0],[1.1,0,0],[0,5,0],9);m.pop()}m.set(M.COPPER,0xe2ab3c);m.lathe([[3.6,17.6],[3.2,20.4],[1.9,23.2],[1.6,25.2],[1.75,26],[1.35,28],[.62,50],[.2,71.5]],8);m.sphere(0,72.4,0,.8,8);m.box(-.1,73.2,-.1,.1,80,.1,'xXzZY',20);m.box(-.1,77,-1.3,.1,77.35,1.3,'xXyYzZ',20);for(const s of[-1,1])m.tube([[0,74.6,0],[s*.5,75.4,s*1.1],[s*.2,76.2,s*1.9]],.22,4);m.pop();m.pop();
 // усыпальница и монетный двор
 m.push().T(22,0,-66);m.set(M.PLASTER,0xd9bf7e);m.box(-10,0,-20,10,14,0,'xXzZ',10);m.set(M.PLASTER,W);m.push().T(0,14,-10);m.lathe([[7,0],[7,6]],12);m.set(M.ROOF,0x39464a);m.lathe([[7.4,6],[7,9],[4,13],[1.4,14.6],[1.3,17]],14);m.set(M.COPPER,0xe2ab3c);m.lathe([[1.6,17],[.6,19],[.1,22]],8);m.pop();m.pop();m.pop();
 for(const[x,z,w,d,h,c]of[[300,-700,60,16,9,0xdcb060],[270,-470,46,14,8,0xc9a05a],[320,-620,36,12,9,0xd9b06a],[330,-430,44,14,9,0xb9553f],[360,-745,52,20,12,0xd8b66e]]){m.push().T(x,1,z).RY(-PI/2);m.set(M.PLASTER,c);m.box(-w/2,0,-d,w/2,h,0,'xXzZ',14);m.set(M.ROOF,0x6d5148);m.quad([-w/2-.4,h,.5],[w+.8,0,0],[0,4,-d/2],20);m.set(M.GLOSS,0x20262d);for(let i=0;i<w/5;i++)m.quad([-w/2+1.6+i*5,h*.35,.08],[1.6,0,0],[0,2.6,0],9);m.pop()}
 for(const x of[352,365]){m.push().T(x,0,-690+x*.1);m.set(M.BRICK,0x9a5542);m.lathe([[2,0],[1.3,34],[1.6,35]],9);m.pop()}
 m.set(M.GRASS,0x667f45);m.quad([215,2.0,-330],[190,0,0],[0,0,-560],60);for(let i=0;i<54;i++){const x=236+R()*110,z=-330-R()*540;if(Math.abs(x-294)<26&&Math.abs(z+545)<60)continue;blob(m,R,x,3+R()*2,z,5+R()*4)}m.pop();m.end()}
// крона издалека
function blob(m,R,x,y,z,r){const near=x*x+z*z<520*520;m.set(M.WOOD,0xa09280,.5);const cy=y+r*1.12,tp=[x+(R()-.5)*r*.2,y+r*.95,z+(R()-.5)*r*.2];m.tube([[x,y-.3,z],[x+(R()-.5)*.3,y+r*.45,z],tp],t=>r*(.045-.02*t),5);
 // крона из крупных веток с фотографии, ближе к мосту их больше
 const n=near?46:20,g=.44+R()*.09;for(let k=0;k<n;k++){const a=R()*6.283,b=R()*1.75-.75,q=Math.sqrt(Math.max(0,1-b*b)),t=.25+R()*.45,S=r*(near?.62:.95)*(.8+R()*.4),o=[x+Math.cos(a)*q*r*t*.8,cy+b*r*t*.75-S*.2,z+Math.sin(a)*q*r*t*.8],v=[Math.cos(a)*q+(R()-.5)*.8,b*.8+.35+(R()-.5)*.6,Math.sin(a)*q+(R()-.5)*.8],l=Math.hypot(...v)||1,d=v.map(e=>e/l*S);let w=[R()-.5,R()-.5,R()-.5];const dt=(w[0]*d[0]+w[1]*d[1]+w[2]*d[2])/(S*S);w=w.map((e,i)=>e-d[i]*dt);const wl=Math.hypot(...w)||1,c=.8+.2*(b*.5+.5);m.set(M.LEAF,[g*c,(g+.02)*c,g*c],R());m.spray(o,d,w.map(e=>e/wl*S),R()*4|0,[x,cy,z])}}
// ─── набережная под дальними домами: гранит до воды, парапет и мостовая до самых стен; вода справа от хода a→b ───
function kay(m,P,w=20){for(let i=0;i<P.length-1;i++){const[a,b]=[P[i],P[i+1]],L=Math.hypot(b[0]-a[0],b[1]-a[1]);m.push().T(a[0],0,a[1]).RY(-Math.atan2(b[1]-a[1],b[0]-a[0]));m.set(M.STONE,0x8f8a85);m.quad([0,WY-1,0],[L,0,0],[0,9.65,0],60);m.set(M.STONE,0xa8a29c);m.box(0,.05,-.3,L,1.05,.3,'yYZ',60);m.set(M.ASPHALT,0x807e7a);m.quad([0,.04,0],[L,0,0],[0,0,-w],150);m.pop()}}
// ─── южный берег ───
function south(m,R){m.begin('южный берег','br');m.push().T(BX,0,0);
 // гранитная набережная и вода у стенки
 const S1=[[-300+50*(NEAR-60)/420,NEAR],[-250,480],[-150,960],[-80,1400],[40,1900]],S0=[[-900,-1420],[-705,-937],[-500,-480],[-300-200*(NEAR-60)/420,-NEAR]];for(const P of[S0,S1])for(let i=0;i<P.length-1;i++){let[a,b]=[P[i],P[i+1]];if(P===S1)[a,b]=[P[i],P[i+1]];const L=Math.hypot(b[0]-a[0],b[1]-a[1]);m.push().T(a[0],0,a[1]).RY(-Math.atan2(b[1]-a[1],b[0]-a[0]));const s=1;m.set(M.STONE,0x8f8a85);m.quad([L,WY-1,0],[-L,0,0],[0,9.6,0],24);m.quad([0,WY-1,0],[L,0,0],[0,9.6,0],24);m.set(M.STONE,0xa8a29c);m.box(0,.05,-.3,L,1.05,.3,'yYzZ',30);m.pop()}
 landS(m);
 // Дворцовая набережная: дома, Мраморный, Зимний
 const off=(P,d)=>P.map(([x,z])=>[x-d,z]);row(m,R,[[-548,-470],[-345,-66]].map(q=>q),{h:17,dh:6,lit:.34});row(m,R,[[-345,66],[-292,420]],{h:16,dh:6,lit:.3});row(m,R,[[-262,640],[-190,960],[-112,1420]],{h:17,dh:7});
 // Летний сад: деревья и знаменитая решётка
 for(let i=0;i<70;i++){const t=R();blob(m,R,lerp(-300,-270,t)-20-R()*70,0,lerp(430,630,t),7+R()*4)}m.set(M.METAL,0x23262a);m.box(-268,0,438,-267.4,3,628,'xXY',30);m.set(M.STONE,0xb09a90);for(let i=0;i<20;i++){m.push().T(-266.6,0,440+i*9.8);m.lathe([[.5,0],[.45,3.4],[.6,3.6]],7);m.set(i%2?M.COPPER:M.STONE,0xb09a90);m.lathe([[.5,3.6],[.4,4.4],[0,4.8]],7);m.set(M.STONE,0xb09a90);m.pop()}
 // Зимний дворец
 {const a=[-660,-800],b=[-745,-1010],L=Math.hypot(b[0]-a[0],b[1]-a[1]);m.push().T(a[0],0,a[1]).RY(-Math.atan2(b[1]-a[1],b[0]-a[0]));m.set(M.PLASTER,0x7fa893);m.quad([0,0,0],[L,0,0],[0,23,0],20);m.quad([L,0,0],[0,0,-60],[0,23,0],20);m.set(M.PLASTER,0xf2efe4);m.box(-.5,11,0,L+.5,12,1,'yYZ',40);m.box(-1,22,-1,L+1,24,1.4,'xXyYZ',40);for(let i=0;i<=46;i++){const x=i*L/46;m.box(x-.55,0,0,x+.55,22,1.0,'xXZ',40);m.set(M.STONE,0x6e6a5c);m.push().T(x,24,0);m.lathe([[.6,0],[.45,1.2],[.6,2.2],[.25,3.2],[0,3.8]],5);m.pop();m.set(M.GLOSS,0x222930);if(i<46)for(const y of[2.5,8,14,18.6])m.quad([x+1.3,y,.1],[2.1,0,0],[0,y===8?2.4:3,0],9);m.set(M.PLASTER,0xf2efe4)}m.set(M.ROOF,0x5f6f68);m.quad([0,24,-1],[L,0,0],[0,4,-12],40);m.pop();row(m,R,[[-655,-785],[-556,-505]],{h:18,dh:5,c:[0xcfc3a4,0xd9c48e,0xc9b9a0],lit:.3})}
 // Исаакий и Адмиралтейство
 m.push().T(-1324,0,-1505);m.set(M.STONE,0x9c948a);m.box(-45,0,-45,45,42,45,'xXzZY',30);m.lathe([[14,42],[14,72]],20);m.set(M.STONE,0xb0a596);for(let i=0;i<20;i++){const g=i/20*2*PI;m.push().T(cos(g)*16,46,sin(g)*16);m.lathe([[1,0],[.9,18]],5);m.pop()}m.set(M.COPPER,0xe8b23e);m.lathe([[14.6,72],[14,80],[10,89],[4,94],[3.4,95]],24);m.lathe([[3.4,95],[3.2,101],[2.4,104],[.4,108],[.2,112]],10);for(const s of[-1,1])for(const t of[-1,1]){m.push().T(s*30,42,t*30);m.set(M.STONE,0x9c948a);m.lathe([[5,0],[5,8]],8);m.set(M.COPPER,0xe8b23e);m.lathe([[5.4,8],[4,13],[.4,16]],10);m.pop()}m.pop();
 m.push().T(-985,0,-1291);m.set(M.PLASTER,0xe0b95c);m.box(-120,0,-20,20,15,20,'xXzZY',30);m.box(-9,15,-9,9,34,9,'xXzZY',20);m.set(M.PLASTER,0xf4f0e2);m.box(-7,34,-7,7,43,7,'xXzZY',20);m.set(M.COPPER,0xe8b23e);m.lathe([[6,43],[5,48],[1.4,52],[.8,60],[.1,72]],8);m.pop();
 // у въезда: Суворов, дом Салтыкова, Марсово поле
 m.push().T(-338,0,0);m.set(M.STONE,0x9a8f86);m.lathe([[2.4,0],[2.4,.5],[1.5,.7],[1.4,3.8],[1.8,4.1],[1.2,4.4]],18);m.set(M.COPPER,0x4a4436);m.lathe([[.5,4.4],[.42,5.6],[.55,6.4],[.3,6.9],[.26,7.4],[0,7.6]],10);m.tube([[.3,6.6,0],[.9,7.3,-.2],[1.3,8.4,-.3]],.09,6);m.pop();m.set(M.GRASS,0x6f8f4a);m.quad([-700,.02,60],[330,0,0],[0,0,-150],60);for(let i=0;i<30;i++)blob(m,R,-420-R()*200,0,-85+R()*140,4+R()*3);
 m.pop();m.end();for(const[a,z]of[[-338,0]])LCIRC.push([BX+a,z,2.6])}
// ─── Стрелка и дальний запад ───
const MAK=[[-158,-1361],[56,-1385],[134,-1482],[270,-1541],[300,-1640]];// набережная от Стрелки вдоль Малой Невы
function west(m,R){m.begin('Стрелка','br');m.push().T(BX,0,0);m.set(M.STONE,0xa19184);
 // берег острова
 m.push().T(-262,WY-1,-1361);m.set(M.STONE,0x9c8d82);m.lathe([[105,0],[104,9]],28,-.2,PI+.2);m.set(M.GRASS,0x6c8a4c);m.lathe([[104,9],[0,9.2]],28,-.2,PI+.2);m.pop();{// мостовая острова кончается у стенки набережной
  const Q=[[-420,-1921],[-420,-1361],...MAK,[300,-1921]],s=m.n;m.set(M.ASPHALT,0x807e7a);for(const[x,z]of Q)m.v(x,.1,z,0,1,0,x,z);for(let i=1;i<Q.length-1;i++)m.tri(s,s+i,s+i+1)}
 // Биржа
 m.push().T(-262,.3,-1420);m.set(M.STONE,0xc9c2b4);m.box(-42,0,-60,42,5,14,'xXYZz',30);m.set(M.PLASTER,0xeae4d6);m.box(-26,5,-50,26,27,-4,'xXzZ',30);portico(m,-36,36,5,22,8,10,0xf6f2e8);m.set(M.ROOF,0x7a837f);m.quad([-37,24.2,9],[37,7,0],[0,0,-62],40);m.quad([0,31.2,9],[37,-7,0],[0,0,-62],40);ped(m,-28,28,26,7,-3.5,0xeae4d6);m.pop();
 // Ростральные колонны
 for(const s of[-1,1]){m.push().T(-262+s*62,.3,-1330);m.set(M.STONE,0xa89a8c);m.box(-5,0,-5,5,5,5,'xXYzZ',20);m.set(M.PLASTER,0xb5432c);m.lathe([[2.7,5],[2.3,27],[3,28]],14);m.set(M.STONE,0x3a4a44);for(const y of[10,15,20,25])for(const g of[0,PI/2,PI,PI*1.5]){m.push().T(0,y,0).RY(g);m.box(2,-.5,-.35,4.2,.7,.35,'xXyYzZ',20);m.pop()}m.set(M.COPPER,0x4a4c40);m.lathe([[1.4,28],[1.6,30],[2.4,31.4],[1.2,31.8]],10);m.set(M.EMIT,0xff9a3c,.9);m.lathe([[1.0,31.6],[.9,33],[0,35.5]],7);m.light(0,33.5,0,0xff8a30,120,1);m.pop()}
 // Кунсткамера, Дворцовый мост, дома Васильевского
 m.push().T(-420,0,-1440);m.set(M.PLASTER,0x7fb0a4);m.box(-50,0,-10,50,17,10,'xXzZY',30);m.set(M.PLASTER,0xf2efe4);m.box(-8,17,-8,8,28,8,'xXzZY',20);m.set(M.PLASTER,0x7fb0a4);m.lathe([[6.4,28],[6,38],[6.8,38.6]],8);m.set(M.PLASTER,0xf2efe4);m.lathe([[4,38.6],[3.8,46],[4.4,46.6],[2,50],[.4,54]],8);m.pop();
 m.set(M.STONE,0x8b847b);{const a=[-330,-1290],b=[-790,-1130];for(let i=0;i<5;i++){const t=(i+.5)/5;m.box(lerp(a[0],b[0],t)-6,WY,lerp(a[1],b[1],t)-10,lerp(a[0],b[0],t)+6,-1,lerp(a[1],b[1],t)+10,'xXzZ',30)}m.set(M.METAL,0x4f5c58);m.push().T(a[0],0,a[1]).RY(-Math.atan2(b[1]-a[1],b[0]-a[0]));const L=Math.hypot(b[0]-a[0],b[1]-a[1]);m.box(0,-1.6,-12,L,.6,12,'yYzZ',60);for(let i=0;i<18;i++){m.set(M.EMIT,0xffe0b0,.8);m.sphere(i*L/17,8,12,.6,5)}m.pop()}
 row(m,R,[[40,-1400],[120,-1500],[260,-1560]].map(q=>q).reverse(),{h:16,dh:9});row(m,R,[[-160,-1440],[20,-1430]].reverse(),{h:17,dh:6});
 kay(m,MAK);
 // Малая Нева, Биржевой мост, Петровский остров, Лахта-центр в дымке
 row(m,R,[[430,-1500],[420,-1240],[400,-980]],{h:18,dh:10});kay(m,[[414,-1560],[402,-1240],[382,-960]]);for(let i=0;i<40;i++)blob(m,R,440+R()*60,0,-940-R()*160,8+R()*5);
  m.pop();m.end()}
// ─── север: Троицкая площадь, мечеть, Петроградская набережная, парусник ───
function north(m,R){m.begin('северный берег','br');m.push().T(BX,0,0);const P=[[291,14],[300,60],[318,300],[392,520],[560,820],[760,1200]],Q=[[340,-300],[322,-190],[300,-60],[291,-14]];
 for(const K of[P,Q])for(let i=0;i<K.length-1;i++){const a=K[i],b=K[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);m.push().T(a[0],0,a[1]).RY(-Math.atan2(b[1]-a[1],b[0]-a[0]));m.set(M.STONE,0x8f8a85);m.quad([L,WY-1,0],[-L,0,0],[0,9.6,0],24);m.quad([0,WY-1,0],[L,0,0],[0,9.6,0],24);m.set(M.STONE,0xa8a29c);m.box(0,.05,-.3,L,1.05,.3,'yYzZ',30);m.pop()}
 landN(m);m.set(M.GRASS,0x6c8a4a);m.quad([350,.02,-20],[330,0,0],[0,0,-170],60);for(let i=0;i<110;i++){const x=345+R()*320,z=(R()<.6?-1:1)*(18+R()*170);if(z>40&&x>330&&x<470)continue;blob(m,R,x,0,z,6+R()*5)}
 // дом политкаторжан и набережная
 m.push().T(352,0,58).RY(PI/2+PI);m.set(M.CONCRETE,0xb0a99b);m.pop();m.set(M.CONCRETE,0xb4ab9b);m.box(338,0,40,352,24,118,'xXzZY',4);m.set(M.GLOSS,0x222930);for(let j=0;j<6;j++)for(let i=0;i<17;i++)m.quad([337.9,2.4+j*3.7,42+i*4.5],[0,0,2.8],[0,1.9,0],9);for(let j=0;j<6;j++)for(let i=0;i<3;i++)m.quad([351-i*4.6,2.4+j*3.7,39.9],[-2.8,0,0],[0,1.9,0],9);
 row(m,R,[[338,150],[366,310],[436,520],[600,820],[800,1200]].reverse(),{h:20,dh:9,lit:.32});
 // соборная мечеть
 m.push().T(736,0,-28);m.set(M.STONE,0x8f8f8c);m.box(-20,0,-24,24,18,24,'xXzZY',30);m.lathe([[12,18],[12,26]],20);m.set(M.GLOSS,0x3f9fae);m.lathe([[12.6,26],[13.6,30],[12,36],[7,43],[1.4,47.5],[.3,52]],24);for(const s of[-1,1]){m.push().T(-20,0,s*14);m.set(M.STONE,0x8f8f8c);m.lathe([[3.4,0],[3,34],[3.8,35.4],[3.8,36.4],[2.4,37],[2.3,42]],12);m.set(M.GLOSS,0x3f9fae);m.lathe([[2.7,42],[2.8,43.6],[1.6,47],[.2,51]],12);m.pop()}m.pop();
 // телебашня
 m.push().T(1500,0,-560);m.set(M.METAL,0x8f8f92);for(const g of[0,2.1,4.2])m.tube([[cos(g)*28,0,sin(g)*28],[cos(g)*8,120,sin(g)*8],[cos(g)*3,220,sin(g)*3]],1.1,4);m.lathe([[7,190],[8,196],[6,202]],10);m.tube([[0,200,0],[0,316,0]],1.4,5);m.set(M.EMIT,0xff4030,.9);for(const y of[120,220,316])m.sphere(0,y,0,1.6,6);m.pop();
 // трёхмачтовый фрегат-ресторан у набережной
 m.push().T(296,WY,350).RY(-PI/2-.14);const wood=0x3a2a1e;m.set(M.WOOD,wood);for(const s of[-1,1]){const n=14;const st=m.n;for(let i=0;i<=n;i++){const t=i/n,x=lerp(-28,30,t),w=5.2*Math.pow(sin(PI*Math.min(1,.12+t*.9)),.55)*(t>.92?(1-t)/.08+.02:1),h=4.6+2.2*(2*t-1)**2;m.v(x,0,s*w*.55,0,0,s,x*.2,0);m.v(x,h*.5,s*w,0,0,s,x*.2,.5);m.v(x,h,s*w*.94,0,0,s,x*.2,1)}for(let i=0;i<n;i++)for(let j=0;j<2;j++){const a=st+i*3+j;s>0?(m.tri(a,a+3,a+4),m.tri(a,a+4,a+1)):(m.tri(a,a+4,a+3),m.tri(a,a+1,a+4))}}m.set(M.WOOD,0x8a5a34);m.box(-26,4.2,-4.4,24,4.5,4.4,'Y',10);m.set(M.WOOD,0xc9b48a);m.box(-24,4.5,-3.6,8,7.4,3.6,'xXYzZ',10);for(let i=0;i<10;i++)for(const s of[-1,1]){m.set(M.EMIT,0xffcf86,.5);m.quad(s>0?[-22+i*3,5.2,3.66]:[-20.2+i*3,5.2,-3.66],[s*1.8,0,0],[0,1.3,0],9)}m.set(M.WOOD,0x5a4430);for(const[x,h]of[[-15,24],[2,29],[17,25]]){m.tube([[x,4,0],[x,h+4,0]],t=>.32-.2*t,6);for(const y of[.45,.68,.86])m.tube([[x,h*y+4,-7*(1.2-y)],[x,h*y+4,7*(1.2-y)]],.12,4);m.set(M.METAL,0x17181a);for(const s of[-1,1])for(const k of[-3,0,3])m.tube([[x+k,5,s*4.6],[x,h*.72+4,0]],.04,3);m.set(M.WOOD,0x5a4430)}m.tube([[27,5.5,0],[40,10.5,0]],.22,5);m.pop();
 m.pop();m.end()}
// ─── восток: Литейный мост и Выборгская сторона ───
function east(m,R){m.begin('восток','br');m.push().T(BX,0,0);m.set(M.STONE,0x8b847b);for(let i=0;i<5;i++){const x=lerp(-60,520,(i+.5)/5);m.box(x-5,WY,1290,x+5,-.5,1312,'xXzZ',30)}m.set(M.METAL,0x55605a);m.box(-140,-1.4,1288,784,1,1314,'yYzZ',80);for(let i=0;i<20;i++){m.set(M.EMIT,0xffe0b0,.8);m.sphere(-120+i*42,8,1288,.6,5)}row(m,R,[[-200,1900],[300,2000],[900,1900]].reverse(),{h:20,dh:16,w:40,bay:5});row(m,R,[[900,1880],[820,1240]],{h:18,dh:12});kay(m,[[760,1200],[800,1430],[872,1862],[300,1980],[62,1933],[40,1900]]);for(const[x,z,h]of[[300,1950,60],[520,1960,52],[620,1930,66]]){m.push().T(x,0,z);m.set(M.BRICK,0x9a5a48);m.lathe([[2.6,0],[1.7,h]],8);m.pop()}m.pop();m.end()}
export function bridge(m){const R=rng(1903);m.zone='br';
 // вода
 m.begin('Нева','br');m.set(M.WATER,0x2c3f46);for(let x=-900;x<900;x+=300)for(let z=-2100;z<2100;z+=300)m.quad([BX+x,WY,z+300],[300,0,0],[0,0,-300],75);m.end();
 deck(m);fortress(m,R);south(m,R);west(m,R);north(m,R);east(m,R);
 m.begin('мост машины','br');m.end();LBOX.push([BX-296,-8.8,BX-3,-8.25],[BX+3,-8.8,BX+296,-8.25],[BX-296,8.25,BX-3,8.8],[BX+3,8.25,BX+296,8.8]);m.zone='street'}
