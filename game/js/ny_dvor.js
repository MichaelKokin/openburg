// Праздник живёт в отдельном проходе NY. У площади свои координаты (восток, юг).
import {MX} from './mesto_nav.js';
const {cos,sin,PI,hypot,atan2,max,min}=Math;
const Z='p:dvortsovaya',X=MX+35,B=55, A=245.42,D=32.16,ground=.14;
const reds=[0xcf3122,0xd78c28,0x155992,0xc93225,0xf5c762,0xd24026,0x237768];
function palace(m,K){
 const {M}=K,R=K.rng(1812);
 K.begin(m,'Ель. Дворцовая площадь');
 // Догадка — точное положение ствола на оси площади меняется от сезона к сезону.
 m.push().T(X,0,B);
 // Крупные составные лапы вместо генерации отдельных иголок 28-метровой ели.
 const h=28,scale=2.24;
 m.push().S(scale);
 K.elka(m,0,0,0,h/scale,{pot:0,wd:.225,y0:.109,gus:1.04,seed:32,cc:0x284738,
  toys:1.8,tr:.097,tc:reds,star:0,lights:1.56,turns:19,c:[0xffdf8f,0xffd989,0xffedc4,0xffac49],
  r:.022,g:.21,l:0,b:K.RITM.sami,sn:.46});
 m.pop();
 // Тёплые нити с провисом, советские флажки и вытянутые игрушки.
 for(let j=0;j<10;j++){
  const n=14-j,rad=6.38-j*.516,y=3.12+j*2.36,ph=.38*j;
  const cord=[];
  for(let i=0;i<=n*8;i++){
   const a=ph+i*PI/(4*n),s=sin(i*PI/8)**2,r=rad+.15*s;
   const point=[r*cos(a),y-.67*s,r*sin(a)];cord.push(point);
   if(i===n*8)continue;
   if(i%2===0){
    K.lampa(m,...point,{r:.058,g:.58,c:i%8?0xffdb87:0xfff0cc,ph:K.RITM.rovno});
   }
   if(i%4===2||i%4===0){
    m.push().T(...point).RY(PI/2-a).RX(-.21+R()*.3).RZ(.26*(R()-.5));
    const w=.155,b=.39+R()*.13;
    m.set(M.SMOOTH,reds[R()*reds.length|0]).box(-w,-b,-.014,w,-.03,.014,'Zz');
    m.set(M.EMIT,0xffd893,.86).box(-w,-b+.025,.02,w,-b+.065,.03,'Z');
    m.pop()
   }
  }
  m.set(M.METAL,0x55452d).tube(cord,.016,3);
  for(let i=0;i<n;i++){
   const a=ph+(i+.5)*2*PI/n,r=rad+.03;
   K.shar(m,r*cos(a),y-.8,r*sin(a),.18+.1*R(),reds[(i+j)%reds.length]);
  }
 }
 for(let i=0;i<32;i++){
  const t=i/32,a=17*t,r=1.38-.85*t;
  K.lampa(m,r*cos(a),24.7+t*3.35,r*sin(a),{r:.057,g:.48,c:i%4?0xffdc87:0xfff1d8,ph:K.RITM.rovno})
 }
 K.zvezda(m,0,h+1.47,0,1.48,{c:0xffe6a3,f:2.6,ry:.77});
 K.oreol(m,0,h+1.5,0,2.76,0xffdd9d,1.04);
 for(const a of [.55,2.48,4.76]){
  K.svet(m,7.8*cos(a),4.6,7.8*sin(a),0xffbd66,8,13);
  K.svet(m,5*cos(a),16,5*sin(a),0xffde9c,13,16);
 }
 m.set(M.WOOD,0x722322).lathe([[4.6,0],[4.6,1.24],[4.4,1.33],[0,1.33]],32);
 m.set(M.STONE,0xffd590).lathe([[4.64,.35],[4.64,.46],[4.6,.48]],32);
 for(let i=0;i<32;i++){
  const a=i*PI/16,r=7.6,step=2*r*sin(PI/32);
  m.push().RY(a).T(0,0,r);
  m.set(M.METAL,0x4c4031).box(-.065,.01,-.065,.065,1.04,.065);
  m.set(M.GOLD,0xe0aa54).sphere(0,1.08,0,.104,6);
  m.push().RY(PI/32);
  for(const y of [.22,.88])m.set(M.METAL,0x494134).box(0,y,-.04,step,y+.06,.04);
  for(let k=1;k<7;k++)m.box(step*k/7-.018,.18,-.02,step*k/7+.018,.93,.02);
  m.pop();
  if(i%2===0){
   const w=.6+R()*.65,H=.34+.75*R();
   m.push().T(0,.01,-2.27).RY(.5-R());
   m.set(M.GLOSS,reds[i%7],.52).box(-w/2,0,-.52,w/2,H,.52);
   m.set(M.GOLD,0xffc258).box(-.078,0,-.53,.078,H+.01,.53);
   m.box(-w/2-.01,0,-.07,w/2+.01,H+.02,.07);m.pop()
  }
  m.pop()
 }
 m.pop();K.solid(X,B,7.69);
 K.begin(m,'Следы вокруг ели',{snow:1});
 K.sledy(m,[[X+18,B+34],[X+8,B+22],[X+6.6,B+13],[X+8,B+7],[X+10,B+2]],.012,{seed:80});
 K.sledy(m,[[X+4,B+32],[X+4.4,B+21],[X-2,B+14],[X-8,B+10]],.012,{seed:12});
}
function courtyard(m,K){
 const {M}=K;
 K.begin(m,'Маленькая ёлка у баков');
 m.push().T(A,ground,D).RY(1.02);
 // Старая табуретка, эмалированное ведёрко и корюшка вместо звезды.
 m.set(M.WOOD,0x91603f);
 for(const x of [-.21,.21])for(const z of [-.16,.16])m.box(x-.033,0,z-.033,x+.033,.47,z+.033);
 m.set(M.PLASTER,0x498384).rbox(-.31,.45,-.235,.31,.52,.235,.023);
 m.set(M.SMOOTH,0xb34227).lathe([[.105,.52],[.15,.76],[.145,.79],[.13,.77],[0,.76]],13);
 m.set(M.METAL,0xebe4c5).lathe([[.153,.73],[.153,.77]],13);
 K.elka(m,0,.71,0,1.03,{seed:43,pot:0,star:0,tilt:.07,lights:0,toys:.39,tr:.043,c:K.SOVOK,wd:.38});
 m.push().T(-.063,1.78,0).RZ(.16);
 m.set(M.CHROME,0xd8d4af).push().S(1,.32,.28).sphere(0,0,0,.194,10);m.pop();
 for(const a of [-.37,.37]){m.push().T(.19,0,0).RZ(a).S(1,.26,.23).sphere(.041,0,0,.091,7);m.pop()}
 m.set(M.GLOSS,0x191513).sphere(-.122,.013,.043,.017,7);
 m.pop();m.pop();
 K.solid(A,D,.37);
 K.begin(m,'На один стул',{snow:1});
 K.sugrob(m,A-.29,.14,D-.15,.72,.44,.19,{seed:27});
 K.sledy(m,[[254,36.7],[249.6,34.8],[247.2,33.85],[246.2,32.4]],ground,{seed:27,w:.15});
}
export const parts=[{world:Z,zone:Z,build:palace},{world:'m',zone:'street',build:courtyard}];

// Ушли фотографироваться вчетвером, а в кадре всякий раз трое.
// Можно позвать фотографа в кадр. Работает штатная камера, снимок остаётся на местной плёнке.
function photograph(N){
 const friends=[],x=X+18.28,z=B+13.22;
 function add(dx,dz,h,b,top,hat,sc){
  const n=N.add({x:x+dx,z:z+dz,y:0,yaw:1.04,zone:Z,k:'stand',h,b,o:{top},sc,hat,quiet:2,sm:.8});
  friends.push(n);return n
 }
 const a=add(-.59,1.05,'f09','f07',0xbe3823,'ny:kolp0',.98),
       b=add(-.13,-.04,'m13','m07',0x37536e,'ny:ushanka',1.045),
       c=add(.86,-.82,'f05','f14',0xd5a141,'ny:roga',.945),
       d=add(2.48,2.1,'m02','m20',0x256854,null,1);
 d.yaw=d.yaw0=-2.24;d.hold='phone';
 let epoch=N.t,call=null;
 const ease=v=>(1-cos(PI*min(1,max(0,v))))/2;
 function inFrame(){
  const p=N.me,dx=p.x-x,dz=p.z-z,r=hypot(dx,dz);
  return r>4.5&&r<12&&(dx*.89+dz*.45)/r>.67&&!N.G.tk&&!N.ui.open&&!N.G.anim
 }
 function ask(o){
  if(call||!inFrame())return;
  N.spot(o,x,z,12,'Снять всех вместе',()=>{
   if(!inFrame()||call)return;
   const p=N.me;
   p.yaw=atan2(x+.27-p.x,p.z-z+.42);p.pit=.012;
   call={t:N.t,x:d.x,z:d.z};
  },6);
 }
 function step(){
  const near=N.near(x,z,43);
  if(!near&&!call)return;
  if(call){
   const t=N.t-call.t,u=ease(Math.min(t,6.6-t)/1.93);
   d.x=call.x+(x+1.04-call.x)*u;d.z=call.z+(z-1.72-call.z)*u;
   d.hold=null;d.v=2.06;
   for(const [i,n] of friends.entries()){
    n.yaw0=atan2(N.me.x-n.x,N.me.z-n.z);
    n.k=t>2&&t<3.9?(i%2?'wave':'stand'):i===2&&t>3.9?'clap':'talk';
    joy(n,t-3.8-.17*i,true)
   }
   if(u<1){d.k='walk';d.yaw0=atan2(x+1.04-call.x,z-1.72-call.z)+(t>4?PI:0)}
   if(!call.shot&&t>2.42){
    call.shot=true;
    const dx=x-N.me.x,dz=z-N.me.z,aim=sin(N.me.yaw)*dx-cos(N.me.yaw)*dz;
    if(t<3.4&&N.zone===Z&&inFrame()&&aim>hypot(dx,dz)*.96&&Math.abs(N.me.pit)<.3)N.shoot()
   }
   if(t<6.6)return;
   epoch=N.t;call=null;d.hold='phone'
  }
  const t=(N.t-epoch)%13.2,pose=t>2.6&&t<7,smile=t>4.06&&t<7.46;
  const u=ease(Math.min(t-.7,9.3-t)/1.94);
  a.x=x-.59+u*.16;a.z=z+1.05-u*.26;
  c.x=x+.86-u*.23;c.z=z-.82+u*.1;
  d.x=x+2.48+u*.78;d.z=z+2.1+u*.73;d.yaw0=-2.24;
  d.k=u>0&&u<1?'walk':pose?'film':'phone';d.v=.72;
  a.k=pose&&t<6.2?'wave':t>8.3&&t<10.7?'clap':t>1&&t<2.38?'walk':'talk';
  c.k=t>4.64&&t<6.87?'wave':t>7.38&&t<9.5?'sway':'stand';
  b.k=t>7.1&&t<9.02?'clap':t>10.9?'talk':'stand';
  a.v=c.v=.25;
  a.yaw0=pose?1.07:2.41;c.yaw0=pose?.61:-.91;b.yaw0=pose?.84:t<8?2.23:-.6;
  for(let i=0;i<3;i++)joy(friends[i],t-6.34-i*.22,smile);
  joy(d,t-8.8,false);
  const flash=1-Math.abs(t-5.92)/.17;
  if(flash>0){N.svet(d.x,1.56,d.z,[8*flash,8*flash,9*flash],7);N.spr(d.x-.26,1.49,d.z-.26,.32,[3*flash,3*flash,3*flash])}
 }
 return {ask,step}
}
function joy(n,t,pose){
 const pulse=t>0&&t<1.6?Math.sin(PI*t/1.6)*(.58+.42*sin(t*16)):0;
 n.sm=pose||pulse>0?1.2:.69;
 n.sq=.37*pulse;
 if(pulse&&n.mo){n.mo[0]=pulse*.82;n.mo[1]=pulse*.29}
}
// Пара у общего стола. Работаем с существующими посетителями, без новых мест и реплик.
function toast(N){
 const {G}=N,guests=G.npc.filter(n=>n.zone==='hroniki'&&n.role==='guest'&&!n.h2&&!n.vip&&!n.ny);
 const find=(x,d)=>{const [u,v]=N.toW(N.V.hroniki,x,d);return guests.find(n=>hypot(n.x-u,n.z-v)<.21)};
 const a=find(3.34,5.56),b=find(4.80,6.05);
 if(!a||!b)return;
 const t0=N.t;
 for(const [n,p] of [[a,b],[b,a]])N.mod(n,{k:'talk',hold:'flute',yaw0:atan2(p.x-n.x,p.z-n.z),srv:0,sm:.84,sq:0});
 let ring=-1;
 return ()=>{
  if(G.tk||G.anim||N.ui.open||a.pause||b.pause)return;
  const tick=N.t-t0,round=Math.floor(tick/14),t=tick%14;
  for(const [n,k] of [[a,0],[b,1]]){
   const u=t-1.6-k*.24;
   if(u>=0&&u<2.3){n.k='cheers';n.srv=N.t-u}
   else n.k=t>8+k&&t<10.6+k?'sway':(t<5.4)===(!k)?'talk':'drink';
   joy(n,t-3.65-k*.38,false);
  }
  if(t>2.76&&t<3.12&&ring!==round&&N.near(a.x,a.z,5.8)){ring=round;N.snd.clink()}
 }
}
const lights=Array.from({length:34},(_,i)=>{
 const t=i/34,a=t*PI*9,r=.4*(1-t)+.041;
 return [A+r*cos(a)-.06*t,1.007+.83*t,D+r*sin(a)]
});
export function play(N){
 let group=null,bar=null,on=false;
 return {
  enter(w){if(w===Z&&!group)group=photograph(N)},
  leave(w){if(w===Z){N.G.npc=N.G.npc.filter(n=>!n.ny||n.zone!==Z);group=null}},
  frame(){
   if(N.zone===Z){group?.step();return}
   if(N.zone==='hroniki'){bar??=toast(N);bar?.();return}
   if(N.zone!=='street'||!N.near(A,D,19))return;
   if(on){
    const t=N.t;
    for(let i=0;i<lights.length;i++){const [x,y,z]=lights[i];N.spr(x,y,z,.082,i%3===0?[1.65,.085,.015]:i%3===1?[1.44,.74,.18]:[.08,.94,.85])}
    N.svet(A+.49,1.48,D+.56,[1.52+.08*sin(t*4),.84,.39],3.1)
   }else N.spr(A+.34,1.16,D+.14,.079,[.54+.34*sin(N.t*4),.08,.015])
  },
  targets(o){
   if(N.zone===Z){group?.ask(o);return}
   if(N.zone!=='street'||N.inside)return;
   N.spot(o,A,D,3.8,on?'Погасить гирлянду':'Зажечь гирлянду',()=>{
    on=!on;N.snd.noise(.045,{f:1030,v:.045});
    if(on)N.ui.toast('А вместо звезды — корюшка','')
   },1.3)
  }
 }
}
