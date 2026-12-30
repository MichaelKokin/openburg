// От сквера до гитариста. Пассажир видит настоящую Некрасова через боковое
// окно. Выход на тротуар, даже если попросили пропустить поездку.
import {cabWindow} from './uaz.js';
const {min,max,PI,sin}=Math;
export function toGuitars(G,ui,type,from,to,finish){
 const p=G.p,k='ppsWindow'+type,dist=to-from,seconds=dist/8+.95;
 const drive={step,frame,view,skip};
 let t=0,stopping=false,amb,rumble=0;
 Object.assign(p,{x:from,y:0,z:3.26,yaw:PI-.17,pit:0,vx:0,vz:0});
 G.walkA=0;G.go=null;G.snap=2;G.anim=null;G.ey=undefined;
 function skip(){
  if(stopping)return;
  stopping=true;
  ui.fade(()=>{
   if(G.ppRide!==drive||!G.play||G.zone!=='street')return;
   finish()
  })
 }
 function step(dt){
  if(ui.open||stopping)return;
  t=min(t+dt,seconds);
  // Плавно набираем ход и притормаживаем перед высадкой.
  const a=.95,b=seconds-t;
  const s=t<a?t*t/(2*a):b<a?seconds-a-b*b/(2*a):t-a/2;
  p.x=from+dist*s/(seconds-a);
  p.yaw=max(PI-.44,min(PI+.44,p.yaw));
  p.pit=max(-.24,min(.24,p.pit));
  if(t>=rumble&&G.snd?.ctx){
   rumble=t+.21;
   G.snd.noise(.38,{f:92+min(t,b,1)*50,q:1.55,v:.032,a:.11})
  }
  if(t>=seconds)skip()
 }
 function view(){
  const q=min(1,t,seconds-t);
  return {p:[p.x,1.517+q*.004*sin(t*12),p.z],yaw:p.yaw,pit:p.pit,roll:.002*q*sin(t*5),fov:1.08}
 }
 function frame(R,m4){
  if(!R.pr[k])R.addProps(cabWindow(type));
  amb=R.ambient([p.x,1.45,p.z],'street',amb??{});
  G.props.push({k,m:m4(p.x,0,p.z,0),amb,nr:true,zone:'street'})
 }
 return drive
}
