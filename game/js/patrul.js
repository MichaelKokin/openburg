// Патруль у припаркованного ВАЗа. Можно просто пройти мимо.
// Не занимаем машину бомбилы и не трогаем его платную поездку.
import {SW} from './city.js';
export function patrol(G,add,ui,cars){
 const car=cars.find(([x,z,k])=>k==='vaz'&&Math.abs(x-28.1)<.1&&Math.abs(z-6.35)<.1);
 if(!car)return;
 const [x,z]=car,p=G.p;
 const posts=[[x-.93,z+1.8],[x+.83,z+1.82]];
 if(!posts.every(([a,b])=>G.freeAt(a,b,.35,SW)))return;
 const officers=posts.map(([x,z],i)=>add({
  x,z,yaw:i?-.48:.48,h:i?'m10':'m14',b:i?'m20':'m17',
  o:{top:0x26374a,bot:0x222e40},role:'patrol',zone:'street',quiet:2,k:'stand'
 }));
 let met=false,guide=null,until=0,pin=null;
 function rest(){
  if(!guide)return;
  guide.k=guide.k0;guide.yaw0=guide.restYaw;guide=null
 }
 function leave(){rest();met=false;pin=null}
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
  met=true;G.go=null;n.fc=G.t+2.6;
  ui.talk('ППС у «Жигулей»',G.hand?.id==='cam'?'Иностранец, что ли? How are you?':'Ммм, обознались',[
   ['А где тут читают стихи?',()=>show(n,false)],
   ['А кто играет на улице?',()=>show(n,true)],
   ['Пойти дальше',()=>ui.close()]])
 }
 function targets(A){
  if(G.zone!=='street'||G.inside){leave();return}
  if(guide&&G.t>=until)rest();
  if(Math.abs(p.x-x)>12||Math.abs(p.z-z)>12){met=false;return}
  if(met||G.tk||G.sit||G.ride||G.po)return;
  for(const n of officers)A(n.x,n.z,2.4,'Остановиться у патруля',()=>ask(n),.38)
 }
 function marker(){
  if(!pin)return;
  const d=Math.hypot(pin.x-p.x,pin.z-p.z);
  if(G.t>=pin.end||d<3||d>pin.R||G.zone!=='street'){pin=null;return}
  pin.d=d;return pin
 }
 return {targets,marker,leave}
}
