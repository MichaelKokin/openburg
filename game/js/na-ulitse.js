// Небольшие сцены на Некрасова. Кнопки вызываются только самим игроком.
import {toW,V} from './venues.js';
import {randomPerson} from './cast.js';
import {rng} from './mesh.js';
import {duet} from './duet.js';
const {PI,atan2}=Math;

export function streetScenes(G,add,ui,snd,poemList){
 const p=G.p,R=rng(311);
 // Во время дуэта подменяем только обычную гитару. Город остаётся слышен.
 const side=(x,z,h,b,f)=>add({x,z,yaw:atan2(G.gtr.x-x,G.gtr.z-z),zone:'street',
  c:randomPerson(R,true,{h,b,f}),k:'sway',role:'listener',quiet:2});
 const listeners=[side(83.24,9.45,'f02','f14',1),side(86.05,9.48,'m07','m17',0)];
 let until=0,live=null;
 const [fan,second]=listeners;
 function finish(ended=false){
  if(!live&&!until)return;
  if(live){
   const {q,g,c}=live;live=null;q.onended=null;
   const detach=()=>{q.disconnect();g.disconnect()};
   // Убираем щелчок при уходе посреди ноты. Старая гитара гаснет независимо от новой.
   if(ended)detach();
   else if(c.state==='running'){
    q.onended=detach;
    g.gain.setTargetAtTime(0,c.currentTime,.003);
    q.stop(c.currentTime+.018)
   }else{try{q.stop()}catch{}detach()}

   second.hold=null;second.yaw0=second.restYaw
  }
  until=0;for(const n of listeners)n.k=n.k0
 }
 function blocked(){
  return !G.play||G.zone!=='street'||G.inside||G.ride||G.sit||G.tk||G.po||ui.open||snd.speaking?.()
 }
 function frame(){
  if(until&&G.t>=until)finish();
  if(!live)return;
  const {c,g}=live,d=Math.hypot(p.x-G.gtr.x,p.z-G.gtr.z);
  if(blocked()||!snd.vol||snd.ctx!==c||c.state!=='running'||d>13){finish();return}
  g.gain.setTargetAtTime(.8/(1+(d/4)**2),c.currentTime,.11)
 }
 function play(){
  if(live||until||blocked())return;
  const c=snd.ctx;
  if(!c||!snd.vol||c.state!=='running'){ui.toast('Гитары на Некрасова','Включите звук и попробуйте ещё раз');return}
  const q=c.createBufferSource(),g=c.createGain();
  q.buffer=duet(c);q.connect(g);g.connect(snd.out);
  q.onended=()=>{if(live?.q===q)finish(true)};
  q.start();live={q,g,c};snd.set('guitar',0,800);
  fan.k='clap';second.restYaw=second.yaw0;second.yaw0=PI;
  second.k='guitar';second.hold='guitar'
 }
 function applaud(){
  if(live||until>G.t)return;
  until=G.t+3.4;snd.clap();
  for(const n of listeners)n.k='clap';
  G.gtr.sm=1.1;G.gtr.fc=G.t+1.6
 }
 function sit(x,z,y,yaw,low=false){
  G.go=null;p.vx=p.vz=0;
  G.sit={x,z,y,ox:p.x,oz:p.z,low,quiet:1};
  p.yaw=yaw;p.pit=.02
 }
 function read(){
  const beside=()=>sit(-21.05,7.62,.14,atan2(6,-11.8),true);
  ui.talk('У Маяковского','На поребрике подвинулись. Стихи отсюда тоже слышно.',[
   ['Подсесть',()=>{ui.close();beside()}],
   ['Выбрать стихотворение',()=>{beside();poemList()}],
   ['Пойти дальше',()=>ui.close()]])
 }
 function targets(A){
  if(until&&G.t>=until)finish();
  if(G.tk||G.ride||G.sit)return;
  if(G.zone==='street'){
   if(p.x<-15&&p.x>-33){
    A(-23.3,7.62,2.4,'Сесть на поребрик',()=>sit(-23.3,7.62,.14,PI,true),.35);
    A(-21.05,7.62,2.2,'Подсесть к читателям',read,.62)
   }
   if(p.x>80&&p.x<89&&!until){
    if(!live)A(fan.x,fan.z,2.3,'Похлопать вместе',applaud,.1);
    A(second.x,second.z,2.3,live?'Закончить дуэт':'Попросить сыграть вдвоём',live?finish:play,.1)
   }
  }else if(G.zone==='par'&&p.y<V.par.fl+.7){
   // Третья ступень левого марша в доме 24. Высота и проступь из venues.js.
   const [x,z]=toW(V.par,1.02,5.2+2.5*3.7/13);
   A(x,z,1.95,'Сесть на ступеньку',()=>sit(x,z,V.par.fl+3*2.1/13,PI),.45)
  }
 }
 return {targets,frame,leave:finish,playing:()=>!!live}
}
