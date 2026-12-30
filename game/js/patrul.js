// УАЗ стоит в свободном кармане у сквера. Припаркованные машины улицы
// уже входят в готовые пакеты. Машина бомбилы остаётся на своём месте.
import {toGuitars} from './na-uaze.js';
import {SW} from './city.js';
import {patrolCar,models} from './uaz.js';
// Ссылка ведёт на тот же тротуар, куда высаживает патруль.
export const byGuitars={x:85.87,z:8.35,y:SW,vx:0,vz:0,yaw:2.98,pit:0};
export function patrol(G,add,ui,cars,boxes,random=Math.random){
 if(!cars.length)return;
 const z=6.35,p=G.p;
 const x=[22,40.3].find(x=>!cars.some(([a,b])=>Math.abs(b-z)<2.1&&Math.abs(a-x)<5.1)
  &&[-2,0,2].every(dx=>[-.8,0,.8].every(dz=>G.freeAt(x+dx,z+dz,.2,0))));
 if(x===undefined)return;
 const posts=[[x-.93,z+1.8],[x+.83,z+1.82]];
 if(!posts.every(([a,b])=>G.freeAt(a,b,.35,SW)))return;
 // Одна машина на всё посещение. К разговору, открытию карты и заходу
 // в бар она не привязана. После выезда с Некрасова смена другая.
 let type=random()<.5?0:1,car=null;
 // Второй свободный карман напротив гитаристов. Если застроят, по-прежнему
 // можно спросить дорогу, а поездку не предлагаем.
 const drop=83,exit=byGuitars;
 const canRide=!cars.some(([a,b])=>Math.abs(b-z)<2.1&&Math.abs(a-drop)<5.1)
  &&[-2,0,2].every(dx=>[-.8,0,.8].every(dz=>G.freeAt(drop+dx,z+dz,.2,0)))
  &&G.freeAt(exit.x,exit.z,.27,SW);
 let parked=x,waved=false,boarding=false;
 const box=[];
 function park(){
  const {length,width}=models[type];
  box[0]=parked-length/2;box[1]=z-width/2;box[2]=parked+length/2;box[3]=z+width/2
 }
 park();boxes.push(box);
 function nextShift(){
  car=null;type=1-type;parked=x;park();officers[0].hid=false;waved=false
 }
 function entrance(){
  // Повторный вход с карты после поездки. Простое открытие карты смену не меняет.
  if(parked!==x)nextShift();
  return {x:posts[0][0],z:posts[0][1]+1.29,yaw:.18,pit:-.09}
 }
 function frame(R,m4,street){
  if(G.ppRide){G.ppRide.frame(R,m4);return}
  if(!street){
   if(car||parked!==x)nextShift();
   return
  }
  if(Math.abs(p.x-parked)>100)return;
  if(!car){
   const k=models[type].key;
   if(!R.pr[k])R.addProps(patrolCar(type));
   car={k,m:m4(parked,0,z,0),amb:R.ambient([parked,1.15,z],'street',{}),zone:'street'}
  }
  G.props.push(car)
 }
 const officers=posts.map(([x,z],i)=>add({
  x,z,yaw:i?-.48:.48,h:i?'m10':'m14',b:i?'m20':'m17',
  o:{top:0x26374a,bot:0x222e40},role:'patrol',zone:'street',quiet:2,k:'stand'
 }));
 let met=false,guide=null,until=0,pin=null;
 function rest(){
  if(!guide)return;
  guide.k=guide.k0;guide.yaw0=guide.restYaw;guide=null
 }
 function leave(){
  rest();met=false;pin=null;boarding=false;
  if(G.ppRide){G.ppRide=null;officers[0].hid=false;G.ey=undefined}
 }
 function offer(){
  ui.talk('До музыкантов','Свободно только сзади, за решёткой.',[
   ['Поехали',()=>{
    ui.close();boarding=true;G.go=null;
    ui.fade(()=>{
     if(!boarding||!G.play||G.zone!=='street'||G.inside||G.ride||G.tk||G.sit){boarding=false;return}
     boarding=false;officers[0].hid=true;
     G.ppRide=toGuitars(G,ui,type,x,drop,()=>{
      G.ppRide=null;parked=drop;car=null;park();
      // Смотрим на второго гитариста, чтобы первой появилась просьба сыграть вдвоём.
      Object.assign(p,exit);G.lastEntry='gitary';
      G.go=null;G.ey=undefined;G.snap=2;ui.resetInput?.();
      ui.toast('На Некрасова','Спросите, сыграют ли вдвоём')
     })
    })
   }],
   ['Я пешком',()=>ui.close()]])
 }
 function show(n,music){
  ui.close();
  // Метка на тротуаре у цели. На самих людях уже есть кнопки действий.
  const goal=music?G.gtr:G.poets.m;
  pin={x:goal.x,z:music?8.35:9.55,y:3.2,n:music?'К гитаристу':'К стихам',R:75,c:'yard',end:G.t+75};
  guide=n;until=G.t+4;n.fc=0;n.k='point';n.restYaw=n.yaw0;
  n.yaw0=Math.atan2(pin.x-n.x,pin.z-n.z);
  ui.toast(music?'На слух':'У Маяковского',music?'По этому тротуару, до гитары':'К скверу, там читают вслух')
 }
 function ask(n){
  if(met||G.tk||G.zone!=='street'||ui.open)return;
  rest();met=true;G.go=null;p.vx=p.vz=0;n.fc=G.t+2.6;
  ui.talk('ППС у «'+models[type].name+'»',G.hand?.id==='cam'?'Иностранец, что ли? How are you?':'Ммм, обознались',[
   ['А где тут читают стихи?',()=>show(n,false)],
   ['А кто играет на улице?',()=>show(n,true)],
   ['Пойти дальше',()=>ui.close()],
   ...canRide?[['Подбросите до музыкантов?',offer]]:[]])
 }
 function targets(A){
  if(G.zone!=='street'||G.inside){leave();return}
  if(guide&&G.t>=until)rest();
  if(Math.abs(p.x-x)>12||Math.abs(p.z-z)>12){met=false;return}
  if(parked!==x||boarding||G.ppRide||met||G.tk||G.sit||G.ride||G.po)return;
  // Иногда окликают жестом. Прохожий может не останавливаться.
  if(!waved&&!ui.open&&Math.hypot(p.x-x,p.z-z-1.8)<4){
   waved=true;
   if(random()<.33){
    guide=officers[0];guide.restYaw=guide.yaw0;guide.k='wave';guide.fc=until=G.t+1.6;
    ui.toast('ППС','У машины вам машут рукой')
   }
  }
  for(const n of officers)A(n.x,n.z,2.4,'Остановиться у патруля',()=>ask(n),.38)
 }
 function marker(){
  if(!pin)return;
  const d=Math.hypot(pin.x-p.x,pin.z-p.z);
  if(G.t>=pin.end||d<3||d>pin.R||G.zone!=='street'){pin=null;return}
  pin.d=d;return pin
 }
 return {targets,marker,leave,frame,box,entrance}
}
