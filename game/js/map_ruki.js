// Руки на карте. Палец по карте двигает карту, палец по бумаге листает страницу.
// Кончилась карта — тот же палец вверх поднимает лист, так что до манифеста всегда один взмах.
// Касания берём из touch-событий: там всегда честный список пальцев, а айфон при жесте «назад» от края не присылает pointercancel
const {hypot,abs,exp,min,max,log}=Math,now=()=>performance.now();
export class Ruki{
 constructor(M,S,c,K,D){Object.assign(this,{M,S,c,K,D});this.P=[];this.L=[];this.fl=null;this.pf=null;this.tap0=null;this.tapped=-1e9;this.last=this.seen=-1e9;this.idle=1e9;
  for(const h of[c,K,D]){const o={passive:false};h.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault();this.m=null;const a=document.activeElement;if(a?.matches?.('input,textarea'))a.blur();this.touch(e)},o);h.addEventListener('touchmove',e=>{if(e.cancelable)e.preventDefault();this.touch(e)},o);h.addEventListener('touchend',e=>{if(e.cancelable)e.preventDefault();this.touch(e)},o);h.addEventListener('touchcancel',e=>this.touch(e,1));
   h.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.button)return;this.m=e.pointerId;this.set([[e.clientX,e.clientY,0]],0,1,e.target)});h.addEventListener('wheel',e=>this.wheel(e),{passive:false})}
  addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;if(this.m===e.pointerId){if(!e.buttons){this.m=null;this.set([],1,1);return}this.set([[e.clientX,e.clientY,0]],0,1);if(this.G?.go&&!this.cap){this.cap=1;c.setPointerCapture?.(e.pointerId)}}else if(e.target===c&&!e.buttons)c.style.cursor=M.hit(e.clientX,e.clientY)?'pointer':''});
  const up=(e,x)=>{if(this.m!==e.pointerId)return;this.m=null;this.cap=0;this.set([],x,1)};addEventListener('pointerup',e=>up(e));addEventListener('pointercancel',e=>up(e,1));
  // любое другое касание, колесо или клавиша останавливает лист, который едет сам
  for(const t of['touchstart','wheel','keydown','pointerdown'])S.addEventListener(t,e=>{if(!this.on(e.target))this.pf=null},{passive:true,capture:true});
  // Safari: щипок не должен увеличивать страницу; на маке это щипок по трекпаду
  let g=1;for(const t of['gesturestart','gesturechange','gestureend'])S.addEventListener(t,e=>{e.preventDefault();if(this.P.length||this.m||'ontouchend'in document&&navigator.maxTouchPoints>1)return;if(t==='gesturestart')g=1;else if(this.at(e.clientX,e.clientY)){M.zoom(e.scale/g,e.clientX,e.clientY);this.last=now()}g=e.scale},{passive:false})}
 on(e){return e===this.c||this.K.contains(e)||this.D.contains(e)}
 at(x,y){return this.on(document.elementFromPoint(x,y))}
 touch(e,x){const L=[];for(const t of e.touches)if(this.on(t.target))L.push([t.clientX,t.clientY,t.identifier]);this.set(L.slice(0,2),x,false,e.target)}
 // колесо листает страницу к манифесту; щипок по трекпаду, Ctrl и открытая карточка меняют масштаб
 wheel(e){const M=this.M;if(!e.ctrlKey&&!e.metaKey&&!M.busy())return;e.preventDefault();if(!M.J)return;this.fl=null;this.last=now();M.zoom(exp(-e.deltaY*(e.ctrlKey&&abs(e.deltaY)<40&&!e.deltaMode?.01:.0014)),e.clientX,e.clientY)}
 // Жест идёт? Паузу считаем не часами, а кадрами, в которых касания молчали, и длинный кадр идёт за короткий: пока страница занята,
 // событие ждёт в очереди, а часы принимали это за остановку, и посреди щипка город перерисовывался заново.
 // Палец замер на стекле — чёткость подходит через четыре тихих кадра или 140 мс, что дольше. Пальцы убраны — сразу
 busy(){return!!this.fl||this.idle<140}
 rest(){this.seen=this.last;this.idle=1e9}
 quiet(t){const d=t-(this.qt??t);this.qt=t;if(this.last!==this.seen){this.seen=this.last;this.idle=0}else this.idle+=min(35,d)}
 // новый список пальцев: сравниваем с прежним
 set(L,cancel,mouse,target){const M=this.M,P=this.P,t=now();if(!M.J){this.P=[];return}
  const same=L.length===P.length&&L.every((p,i)=>p[2]===P[i][2]);if(!same){
   if(!P.length&&L.length){
    // Значок ещё летит из стопки, а hit уже считает по конечным координатам.
    // Запоминаем цель касания. Выбор остаётся за end, когда жест признан нажатием.
    const b=target?.closest?.('.mk:not(.in)');
    const marker=b&&this.K.contains(b)?M.M.find(m=>m.b===b):null;
    this.G={marker,t,x:L[0][0],y:L[0][1],n:0,go:0,mouse,top:this.S.scrollTop,tug:0,edge:null,caught:this.fl&&hypot(this.fl.x,this.fl.y)>.12||!!this.pf};this.fl=this.pf=null}
   const G=this.G;if(!G)return;if(L.length>G.n)G.n=L.length;if(L.length===2){G.go=G.go||0;G.mid=[(L[0][0]+L[1][0])/2,(L[0][1]+L[1][1])/2];G.two=[...L[0],...L[1]];G.pin=t}
   if(P.length===2&&L.length===1){G.pin=t;if(G.zoomed)G.go=1}
   this.P=L;if(!L.length){this.end(G,cancel,t);this.rest()}this.L=[];return}
  if(!L.length)return;const G=this.G;this.P=L;
  if(L.length===2){const[a,b]=P,[p,q]=L;if(!G.zoomed){const z=G.two;if(max(hypot(p[0]-z[0],p[1]-z[1]),hypot(q[0]-z[3],q[1]-z[4]))<7){this.P=P;return}G.zoomed=G.go=1}
   M.an=M.goal=null;G.pin=this.last=t;const d0=max(20,hypot(a[0]-b[0],a[1]-b[1])),d1=max(20,hypot(p[0]-q[0],p[1]-q[1]));M.zoom(d1/d0,(p[0]+q[0])/2,(p[1]+q[1])/2,(a[0]+b[0])/2,(a[1]+b[1])/2);return}
  const x=L[0][0],y=L[0][1];let dx=x-P[0][0],dy=y-P[0][1];
  if(!G.go){if(G.n>1){this.P=P;return}const D=hypot(x-G.x,y-G.y);if(D<(mouse?4:8)){this.P=P;return}G.go=1;M.an=M.goal=null;G.sheet=!mouse&&this.S.scrollTop>1&&abs(y-G.y)>abs(x-G.x);/* первые 8 точек — ещё не жест, их не догоняем: иначе карта дёрнется */const k=mouse?1:1-8/D;dx*=k;dy*=k}
  if(!dx&&!dy)return;this.last=t;this.L.push([t,x,y]);while(this.L.length>2&&t-this.L[0][0]>110)this.L.shift();
  this.drag(G,dx,dy)}
 // сначала карта, а что карта не взяла — листу
 drag(G,dx,dy){const M=this.M,S=this.S,v=M.v,can=!G.mouse&&G.n<2&&!M.busy();let q=S.scrollTop;if(G.top0===undefined)G.top0=q;if(G.py===undefined||abs(G.py-q)>2)G.py=q;
  if(can&&G.py>0&&(dy>0||G.sheet)){const u=max(0,G.py-dy);dy+=u-G.py;G.py=u;S.scrollTop=u}
  if(G.sheet){if(G.py>0||dy<0)return;G.sheet=0}
  const y0=v.y;v.x-=dx/v.s;v.y-=dy/v.s;M.cl();M.moved=1;const rest=dy-(y0-v.y)*v.s;
  if(G.edge===null)G.edge=dy<0&&rest<-.5;
  if(can&&rest<-.01&&abs(this.P[0][1]-G.y)>abs(this.P[0][0]-G.x)){// карта упёрлась на ходу: лист трогается не сразу
   G.tug-=rest;const u=G.edge||G.py>0?-rest:max(0,min(-rest,G.tug-16));if(u){G.py+=u;S.scrollTop=G.py}}}
 end(G,cancel,t){const M=this.M,S=this.S;this.G=null;const L=this.L.filter(q=>t-q[0]<130),a=L[0],b=L.at(-1);let vx=0,vy=0;if(b&&t-b[0]<60&&b[0]-a[0]>8){vx=(b[1]-a[1])/(b[0]-a[0]);vy=(b[2]-a[2])/(b[0]-a[0])}
  const sheet=S.scrollTop>1&&!G.mouse&&(G.sheet||G.py>0);
  if(cancel){if(sheet&&!G.sheet)this.fall(0);return}
  if(!G.go){if(G.caught||t-G.t>(G.mouse?1e9:700))return;if(G.n===2){if(t-G.t<450&&!M.busy()){M.zoomTo(.5,...G.mid);this.tap0=null}}else this.tap(G.x,G.y,G.mouse,t,G.marker);return}
  if(G.n>1&&(G.pin&&t-G.pin<160||hypot(vx,vy)<.3))return;
  if(sheet){// чуть приподняли и отпустили — ложится на место
   if(!G.sheet&&S.scrollTop<54&&vy>-.35)return this.fall(0);if(abs(vy)>.05)this.pf={v:-vy,y:S.scrollTop,t};return}
  const w=min(1,5/max(.01,hypot(vx,vy)));if(hypot(vx,vy)>.06&&!M.still)this.fl={x:vx*w,y:vy*w,t,down:!G.mouse&&G.n<2&&!M.busy()&&M.v.s<M.home.s*1.3&&abs(vy)>abs(vx)*1.2}}
 fall(y){this.pf={to:y,y:this.S.scrollTop,t:now()}}
 tap(x,y,mouse,t,marker){const M=this.M,m=marker??M.hit(x,y);this.tapped=t;if(m){this.tap0=null;M.sel(m.p);return}if(M.busy()){this.tap0=null;M.shut();return}const p=this.tap0;if(p&&t-p.t<320&&hypot(x-p.x,y-p.y)<42){this.tap0=null;M.zoomTo(mouse?1.7:2,x,y)}else this.tap0={t,x,y}}
 // инерция карты и листа
 step(t){const M=this.M,f=this.fl,p=this.pf;
  if(f){const dt=min(40,t-f.t);f.t=t;const v=M.v,x0=v.x,y0=v.y,k=(1-exp(-dt*.0032))/.0032;v.x-=f.x*k/v.s;v.y-=f.y*k/v.s;M.cl();M.moved=1;this.last=t;const rx=f.x*k-(x0-v.x)*v.s,ry=f.y*k-(y0-v.y)*v.s;if(abs(rx)>.5)f.x=0;if(abs(ry)>.5){/* сильный взмах вверх доносит до листа */if(f.down&&f.y<-.25){this.pf={v:-f.y,y:this.S.scrollTop,t};this.fl=null;return}f.y=0}const e=exp(-dt*.0032);f.x*=e;f.y*=e;if(hypot(f.x,f.y)<.02){this.fl=null;this.rest()}}
  this.quiet(t);
  if(p){const S=this.S,dt=min(40,t-p.t);p.t=t;if(abs(S.scrollTop-p.y)>3){this.pf=null;return}if(p.to!==undefined){p.y+=(p.to-p.y)*(1-exp(-dt*.014));if(abs(p.y-p.to)<.6){p.y=p.to;this.pf=null}}else{p.y+=p.v*(1-exp(-dt*.002))/.002;p.v*=exp(-dt*.002);const m=S.scrollHeight-S.clientHeight;if(p.y<=0||p.y>=m||abs(p.v)<.02){p.y=max(0,min(m,p.y));this.pf=null}}S.scrollTop=p.y}}
}
