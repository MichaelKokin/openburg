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
// Впереди — пара со снежком, дальше за фотографом дети кружат вокруг отца.
// d — расстояние от ствола вдоль оси входа, l — вправо в кадре. Места для
// свободного прохода и группового снимка остаются между компаниями.
function party(N,zone){
 const guests=[],street=zone==='street',start=N.t;
 function place(n,d,l){
  n.x=street?d:X+.838*d+.546*l;n.z=street?l:B+.546*d-.838*l;
 }
 function add(d,l,h,b,top,hat,sc=1,extra={}){
  const child=sc<.83;
  const o={zone,k:'stand',h,b,sc,hat:hat?'ny:'+hat:null,quiet:2,sm:.87,yaw:1,
   o:{top,bot:guests.length%2?0x233349:0x403843,...(child?{beard:0,stub:0}:extra)},
   ao:{},hid:true};
  if(child)o.bd=sc<.68?[1.01,1.26,1.2,1.23]:[.97,1.16,1.14,1.14];
  if(!street)o.y=0;
  place(o,d,l);
  const n=N.add(o);guests.push(n);return n
 }
 function face(n,p){n.yaw0=atan2(p.x-n.x,p.z-n.z)}
 function active(){
  let count=0;
  for(const n of guests){
   const dx=n.x-N.me.x,dz=n.z-N.me.z,r=dx*dx+dz*dz;
   const rear=dz*cos(N.me.yaw)-dx*sin(N.me.yaw);
   n.hid=r>(N.mob?31:43)**2||rear>4||N.zone!==zone;
   if(!n.hid)count++
  }
  return count
 }
 function leave(){N.G.npc=N.G.npc.filter(n=>!guests.includes(n))}
 // Мальчик, мама и дедушка у сквера. Держатся вместе, потом машут чтецу.
 if(street){
  const mom=add(-18,10.96,'f09','f07',0x397d75,'ushanka',.97),
   kid=add(-17.2,11.06,'m02','m07',0xe8a623,'dedshapka',.65),
   grand=add(-18.9,10.84,'m13','m20',0x5c4443,'ushanka',1.01,{hair:0xbdb6a4,glasses:1});
  return {leave,step(){
   if(!N.near(-18,11,34)){for(const n of guests)n.hid=true;return}
   const t=N.t-start,u=t*.32,a=sin(u),v=cos(u);
   for(const [i,n] of guests.entries()){
    const x=-18.4+3.48*a+[0,.93,-.9][i],z=10.76+[.12,.34,-.16][i]+sin(u*2+i)*.15;
    if(N.free(x,z,.22,.14)){n.x=x;n.z=z;n.y=N.floor(x,z,.14)}
    const walk=Math.abs(v)>.38;
    n.k=walk?'walk':n===kid?'wave':n===mom?'point':'talk';
    n.yaw0=walk?Math.sign(v)*PI/2:atan2(-15-n.x,19-n.z);
    n.v=.96;joy(n,t%6-i*.3,false)
   }
   active()
  }}
 }
 const child=add(24.4,1.97,'f05','f07',0xff9f22,'dedshapka',.625),
  mom=add(21.3,1.48,'f09','f14',0x14948d,'snegshapka',.995);
 const dad=add(17.3,.16,'m13','m20',0xb64128,'ushanka',1.04),
  tag=add(16.1,1.1,'m02','m07',0x53a5d2,'roga',.71),
  sister=add(18.48,-1.16,'f09','f07',0xe74653,'snegshapka',.64);
 const old=add(18.3,-4.13,'m13','m07',0x534777,'ushanka',.996,{hair:0xa7a29c,glasses:1}),
  lady=add(17.66,-3.04,'f05','f14',0xc7802b,'snegshapka',.945,{hair:0xd9cbbd});
 const trio=[add(14.55,3.8,'f09','f07',0xd64931,'roga',.96),
  add(14.07,5.17,'m02','m20',0x39517c,'kolp2',1.04),
  add(13.13,4,'f05','f14',0x339369,'dedshapka',.99)];
 const pair=[add(11.9,-4.7,'m02','m07',0x296477,'ushanka',1.025),
  add(11.2,-4.7,'f09','f14',0xca4933,'roga',.965)];
 const pals=[add(10.03,-5.7,'f05','f07',0xe2a447,'kolp1',1),
  add(10.55,-6.8,'m13','m20',0x99374a,'dedshapka',1.01),
  add(11.54,-6.37,'m02','m07',0x568963,'kolp2',1.07)];
 for(const [a,b] of [[child,mom],[mom,child],[lady,old],[old,lady]]){
  face(a,b);a.yaw=a.yaw0
 }
 const arc=(a,b,t)=>{
  if(a.hid&&b.hid)return;
  // Летит из ладоней в ладони. После ловли второй участник приседает для броска.
  for(const [n,k] of [[a,0],[b,1]]){
   n.k='catchSnow';
   n.ao.snow={lift:k?max(0,1-Math.abs(t-1.6)*3):max(0,1-Math.abs(t-.45)*3),
    throwing:k?0:max(0,1-Math.abs(t-.87)*4)};
   joy(n,t-(k?1.54:.85),false)
  }
  if(!a.done||!b.done||!N.near(a.x,a.z,15))return;
  const u=min(1,max(0,(t-.82)/.76));
  const mid=n=>{const r=N.hand(n),l=N.hand(n,0);return r.map((v,i)=>(v+l[i])*.5)};
  const x=mid(a),y=mid(b),p=x.map((v,i)=>v+(y[i]-v)*u);
  N.put('ny:snez',p[0],p[1]+.04+4.4*u*(1-u),p[2],{s:1.74})
 };
 return {leave,step(){
  const t=N.t-start;
  // Две дуги по краям безопасного прохода. Дети догоняют друг друга.
  for(const [i,n] of [tag,sister].entries()){
   const u=t*1.08+i*PI+.17*sin(t*1.7+i);
   place(n,17.3+1.26*cos(u),.16+1.52*sin(u));
   n.yaw0=atan2(-1.06*sin(u)+.83*cos(u),-.69*sin(u)-1.27*cos(u))+.42;
   n.k='walk';n.v=1.49;
   n.y=.049*max(0,sin(t*6.4+i))**2;joy(n,t%6.2-i*.95,false)
  }
  for(const [i,n] of pair.entries()){
   // Останавливаются у ограды и разглядывают верхушку. Вторая чуть запаздывает.
   const walk=t+4-i*.44,halfWalk=walk%16;
   const u=PI*(Math.floor(walk/16)+min(halfWalk/12,1))-.5*PI;
   const dx=4.46*cos(u),dz=-.62*sin(u);
   place(n,11.87-.78*i+.62*cos(u),4.46*sin(u)-.65);
   if(halfWalk<12){
    n.k='walk';n.v=.9;n.yaw0=atan2(.838*dz+.546*dx,.546*dz-.838*dx)
   }else{
    face(n,{x:X,z:B});n.k=i?'clap':'point';joy(n,halfWalk-13.1,false)
   }
  }
  if(!active())return;
  face(dad,t%8<4?tag:sister);dad.k=t%5<2.6?'clap':'wave';joy(dad,t%5-1.45,false);
  const half=t%4.5;
  if(half<2.25)arc(child,mom,half);else arc(mom,child,half-2.25);
  old.k=t%9<3?'point':'talk';if(old.k==='point')face(old,{x:X,z:B});else face(old,lady);
  lady.k=t%9<4?'wave':'clap';joy(lady,t%9-3.54,false);joy(old,t%9-4.2,false);
  for(const [i,n] of trio.entries()){
   face(n,trio[(i+1)%3]);n.k=(t+i*2.7)%7<4.2?'dance':'clap';joy(n,t%7-i*.59,true)
  }
  for(const [i,n] of pals.entries()){
   face(n,pals[(i+2)%3]);n.k=(t+3*i)%9<3?'talk':(t+3*i)%9<6?'sway':'clap';
   joy(n,t%9-2.95-.4*i,false)
  }
 }}
}

// Пара у общего стола. Работаем с существующими посетителями, без новых мест и реплик.
function toast(N){
 const {G}=N,guests=G.npc.filter(n=>n.zone==='hroniki'&&n.role==='guest'&&!n.h2&&!n.vip&&!n.ny);
 const find=(x,d)=>{const [u,v]=N.toW(N.V.hroniki,x,d);return guests.find(n=>hypot(n.x-u,n.z-v)<.21)};
 const a=find(3.34,5.56),b=find(4.80,6.05);
 if(!a||!b)return;
 const t0=N.t,c=find(3.1,2.2),d=find(5.2,3.3);
 if(c&&d)for(const [n,p] of [[c,d],[d,c]])N.mod(n,{k:'stand',hold:n===c?'phone':null,yaw0:atan2(p.x-n.x,p.z-n.z),sm:.83,sq:0});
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
  if(c&&d&&!c.pause&&!d.pause){
   c.k=t<2.8?'phone':t<9.5?'film':'talk';d.k=t<3.6?'sway':t<8.5?'dance':t<10.5?'wave':'clap';
   joy(c,t-9.75,false);joy(d,t-9.42,t>4&&t<9.5)
  }
  if(t>2.76&&t<3.12&&ring!==round&&N.near(a.x,a.z,5.8)){ring=round;N.snd.clink()}
 }
}
const lights=Array.from({length:34},(_,i)=>{
 const t=i/34,a=t*PI*9,r=.4*(1-t)+.041;
 return [A+r*cos(a)-.06*t,1.007+.83*t,D+r*sin(a)]
});
export function play(N){
 let group=null,crowd=null,family=null,bar=null,on=false;
 return {
  enter(w){if(w===Z&&!group){group=photograph(N);crowd=party(N,Z)}if(w==='m'&&!family)family=party(N,'street')},
  leave(w){if(w===Z){N.G.npc=N.G.npc.filter(n=>!n.ny||n.zone!==Z);group=crowd=null}if(w==='m'){family?.leave();family=null}},
  frame(){
   if(N.zone===Z){group?.step();crowd?.step();return}
   if(N.zone==='hroniki'){bar??=toast(N);bar?.();return}
   if(N.zone!=='street')return;
   family?.step();
   if(!N.near(A,D,19))return;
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
