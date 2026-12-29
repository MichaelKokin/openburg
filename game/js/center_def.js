// ─── Центр: координаты и правила, где можно ходить. Геометрия лежит отдельно (center.js) и грузится, только когда туда едешь. ───
export const CX=-2600,CW=-3.3;
// Фонтан Казанского сквера, оси и радиус в kazan_plan.js.
export const FONTAN=[CX+1268.35,163.27];
// из осей собора в местные метры центра; сирень сквера в этих осях: место, полуоси куста, высота, поворот (кусты строит kazan_skver.js, праздничные огни вешает ny_center.js)
export const kazP=(x,z)=>[1243.76+.9553*x-.2957*z,243.39+.2957*x+.9553*z];
export const SIREN=[[-28.3,-115.7,2.7,2.7,5.1,0],[-24.8,-112.2,2.6,2.6,5.5,0],[-21.3,-108.8,2.6,2.6,5.3,2],[-18.1,-105.5,2.5,2.5,4.7,1],[-29.9,-109,2.6,2.6,5.5,0],[-26.1,-103.9,2.6,2.6,5.6,1],[-19.9,-100.4,2.7,2.7,5,1],[-21.2,-80.1,2.5,2.5,5.2,2],[-17.1,-79.9,2.5,2.5,5.3,0],[-15.9,-75.7,2.5,2.5,5.5,1],[-17.2,-71.4,2.4,2.4,5.3,2],[-13.1,-71.6,2.4,2.4,5,0],[29.8,-117.2,2.5,2.5,5,1],[26.2,-117,2.6,2.6,5.2,2],[29.2,-113.2,2.5,2.5,5.5,1],[25.1,-112.5,2.6,2.6,5.6,0],[21.9,-108.2,2.6,2.6,5.4,2],[18.4,-107.2,2.5,2.5,5,0],[17.7,-103.5,2.4,2.4,4.8,0],[19.7,-81.6,2.6,2.6,5.3,2],[16.9,-79,2.4,2.4,5.2,0],[17.9,-76.4,2.5,2.5,5.5,1],[13.9,-74.4,2.4,2.4,5,2]];
// Дом Зингера: своя сетка. u — вдоль канала на север, v — на запад, начало — угол Невского и канала
// ofl — пол офиса под крышей, land — сам офис, pl — ось лифта, pd — проём в круглую комнату радиусом rr под куполом, ex — ось двери купола на крышу,
// ter — площадка на скате к Невскому, up — плоская крыша повыше, us — ступени между ними (вдоль Невского)
export const SG={o:[1326.6,87.6],u:[.2,-.98],v:[-.98,-.2],dome:[5,4.9],R:4.15,fl:26,ex:3.94,ter:[2.3,4.9,9.1,19.2],tfl:26.12,up:[6.5,13.4,11.2,18.8],ufl:27.05,us:[13.3,14.6],ves:[1.1,6.1,13.93,18.93],vfl:.5,ofl:22.4,rr:3.4,pl:5.8,pd:5,land:[3,8.6,10.3,17.2]};
// кресла-мешки под куполом: угол, радиус, куда смотрят (угол)
export const BAGS=[[2.76,3.0,3.1],[2.32,2.75,2.9],[4.98,3.05,4.9]];
const OBS=[...BAGS.map(([a,r])=>[Math.cos(a)*r,-Math.sin(a)*r,.56]),[Math.cos(3.578)*3.15,-Math.sin(3.578)*3.15,.3]];
// винтовая лестница из круглой комнаты в купол: стоит у стекла со стороны двора. Углы — от оси лестницы (x на север, z к каналу); вверх — угол убывает.
// s — ступени от первой: −3…0 — пол внизу, 0…17 — ступени, 17…21 — площадка вровень с полом купола
export const VL={c:[7.125,4.331],r:1.1,hole:1.16,a0:225*Math.PI/180,da:Math.PI/9,n:18,end:21};
export const stepY=s=>s<0?SG.ofl:s>=VL.n-1?SG.fl:SG.ofl+(SG.fl-SG.ofl)/VL.n*(Math.floor(s)+1);
export function onStair(u,v,y){const a=u-VL.c[0],b=VL.c[1]-v;let s=(VL.a0-Math.atan2(b,a))/VL.da+3;s=s-Math.floor(s/18)*18-3;if(s+18<VL.end&&Math.abs(stepY(s+18)-y)<Math.abs(stepY(s)-y))s+=18;return{q:Math.hypot(a,b),s,y:stepY(s),a:Math.atan2(b,a)}}
// стулья на крыше: место и поворот — лицом к Казанскому
export const CHAIRS=[[3.1,16.2,-1.7],[3.35,17.4,-1.95]];
// мебель в офисе: длинный стол со стульями; в круглой комнате — круглый стол
export const DESK=[5.2,6.4,11.7,15.5],RT=[3.7,3.95,.8];const inB=(u,v,a,b,c,d,r)=>u>a-r&&u<b+r&&v>c-r&&v<d+r;
export const sgW=(u,v)=>[CX+SG.o[0]+SG.u[0]*u+SG.v[0]*v,SG.o[1]+SG.u[1]*u+SG.v[1]*v];
export const sgL=(x,z)=>{const a=x-CX-SG.o[0],b=z-SG.o[1];return[a*SG.u[0]+b*SG.u[1],a*SG.v[0]+b*SG.v[1]]};
export const VC=(SG.ves[2]+SG.ves[3])/2;
// комната дома Зингера: [имя, высота пола] или null; r — запас до стен
export function room(x,z,y,r=0){const[u,v]=sgL(x,z);if(y<12){if(u>SG.ves[0]+r&&u<SG.ves[1]-r&&v>SG.ves[2]+r&&v<SG.ves[3]-r)return['ves',SG.vfl];if(u>=SG.ves[1]-r-.01&&u<SG.ves[1]+.36+r&&Math.abs(v-VC)<.55-r*.7)return['ves',SG.vfl];if(u>=SG.ves[1]+.3&&u<SG.ves[1]+2.05-r&&Math.abs(v-VC)<.85-r*.8)return['lift',SG.vfl];return null}
 const[du,dv]=SG.dome,a=u-du,b=v-dv,T=SG.ter,L=SG.land,U=SG.up;if(y>SG.fl+8)return Math.hypot(a,b)<.62-r?['ball',SG.fl+12.55]:null;
 {const q=onStair(u,v,y);if(q.q<VL.r+r){if(r){if(q.q<.3||Math.abs(q.y-y)>.55)return null;if(q.q>VL.r-r*.9){const e=q.q*VL.da,s=q.s<0?[q.s+3,-q.s]:q.s>=VL.n-1?[q.s-VL.n+1,VL.end-q.s]:[0,0];if(Math.min(...s)*e<r*.55)return null}}return[q.s<0?'rnd':q.s>=VL.n-1?'dome':'st',q.y]}}
 const D=Math.hypot(a,b);
 if(y>SG.fl-1.2){if(r)for(const o of OBS)if(Math.hypot(a-o[0],b-o[1])<o[2]+r)return null;if(D<SG.R-.5-r)return['dome',SG.fl];
  if(b>0&&Math.abs(u-SG.ex)<.62-r*.6&&v<T[2]+r+.02)return['dome',SG.fl];if(u>T[0]+r&&u<T[1]-r&&v>T[2]+r&&v<T[3]-r)return['ter',SG.tfl];
  if(v>SG.us[0]+r*.6&&v<SG.us[1]-r*.6&&u>T[1]-r-.02&&u<U[0]+r+.02){const t=(u-T[1])/(U[0]-T[1]);return['ter',SG.tfl+(SG.ufl-SG.tfl)*Math.min(1,Math.max(0,Math.ceil(t*5)/5))]}
  if(u>U[0]+r&&u<U[1]-r&&v>U[2]+r&&v<U[3]-r)return['ter',SG.ufl];return null}
 if(r&&(inB(u,v,...DESK,r*.8)||inB(u,v,3,3.5,12.65,14.35,r*.8)||[-1,1].some(e=>inB(u,v,...(e<0?[4.62,5.2]:[6.4,6.98]),11.9,15.3,r*.6))||Math.hypot(u-RT[0],v-RT[1])<RT[2]+.42+r))return null;
 if(D<SG.rr-.04-r)return['rnd',SG.ofl];if(b>0&&Math.abs(u-SG.pd)<.65-r*.6&&v<L[2]+r+.02)return['rnd',SG.ofl];const al=u-SG.pl;
 if(v>=L[2]+r*.9&&v<L[3]-r&&u>L[0]+r&&u<L[1]-r)return['land',SG.ofl];if(v>=L[3]-r-.01&&v<L[3]+.36+r&&Math.abs(al)<.55-r*.7)return['land',SG.ofl];if(v>=L[3]+.3&&v<L[3]+2.05-r&&Math.abs(al)<.85-r*.8)return['lift',SG.ofl];return null}
// лифт: из нижней кабины в верхнюю, с тем же местом и поворотом
export function liftMap(x,z,yaw,up){const[u,v]=sgL(x,z),f=[Math.sin(yaw),-Math.cos(yaw)];let du=f[0]*SG.u[0]+f[1]*SG.u[1],dv=f[0]*SG.v[0]+f[1]*SG.v[1],U,W;if(up){U=SG.pl+(VC-v);W=SG.land[3]+(u-SG.ves[1]);[du,dv]=[-dv,du]}else{U=SG.ves[1]+(v-SG.land[3]);W=VC-(u-SG.pl);[du,dv]=[dv,-du]}const p=sgW(U,W),g=[du*SG.u[0]+dv*SG.v[0],du*SG.u[1]+dv*SG.v[1]];return{x:p[0],z:p[1],yaw:Math.atan2(g[0],-g[1])}}
const inR=(r,x,z)=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
export const inPoly=(W,x,z)=>{if(!inR(W[0],x-CX,z))return false;for(let i=1;i<W.length;i++)if(inR(W[i],x-CX,z))return false;return true};
// тротуар у Зингера: вдоль Невского и вдоль канала
const NEV=(x,z,r)=>{const[u,v]=sgL(x,z);return u>Math.max(-7.9,-8.1+.0385*v)+r&&u<-.95-r&&v>-5.2+r&&v<56-r||v>-5.2+r&&v<-.95-r&&u>-7.9+r&&u<78-r||u+v>-2&&u+v<2.2-r&&u>-2&&v>-2};
export class Ground{constructor(o){this.o=o;this.g=new Map();for(const c of o.circ){const k=c[2]+.5;for(let i=Math.floor((c[0]-k)/3);i<=Math.floor((c[0]+k)/3);i++)for(let j=Math.floor((c[1]-k)/3);j<=Math.floor((c[1]+k)/3);j++){const e=i*8192+j;(this.g.get(e)??this.g.set(e,[]).get(e)).push(c)}}}
 free(x,z,r,y){if(x>CX+800){const q=room(x,z,y,r);if(q)return true;if(y>12||(!NEV(x,z,r)&&!this.district?.free(x,z,r)))return false}else{if(!inPoly(this.o.walk,x,z))return false}for(const c of this.g.get(Math.floor(x/3)*8192+Math.floor(z/3))??[])if(Math.hypot(x-c[0],z-c[1])<c[2]+r)return false;return true}
 floor(x,z,y){if(x>CX+800){const q=room(x,z,y,0);if(q)return q[1];if(y>12)return y>SG.fl-1.2?SG.fl:SG.ofl;const[u,v]=sgL(x,z);return u<-8.75+.0385*v&&u>-35.2+.0417*v?-.13:0}const i=Math.floor((x-CX+230)*2),j=Math.floor((z+230)*2);if(i<0||j<0||i>919||j>919)return 0;return this.o.road[i*920+j]?-.13:0}}
// дорожки для прохожих и полосы для машин, местные метры
export const PATHS=[[[-180,47],[-122,4.5],[-88,-20.5],[-47,-51],[-30,-66],[-14,-77.5],[14,-97.5],[41,-116.5]],[[-52,-15.5],[-10,-46.5],[47,-88.5],[80,-112]],[[-10,-46],[17,-10],[21.5,1],[18,12],[6,18.5],[-7,16],[-19,3],[-41,-26]],[[12,18],[35,52],[62,92],[92,138]],[[2,72],[38,48.5],[107,1],[134,-17]],[[49,-86],[108,0],[133,30]]];
export const ROADS=[[[-205,73],[-130,21],[-62,-27],[0,-70],[60,-110],[205,-209]]];
export const NEVP=[[-4.2,54],[-4.2,-3]],CANP=[[-3.4,-3],[74,-3]];
export const NEVR=[[-28.62,-165],[-12.58,235]];// по двойной осевой
// переход к Казанскому: с северного тротуара через Невский на южный и дальше вдоль сквера; южный тротуар
export const PEREH=[[-4.4,30],[-4.6,9],[-7,2.8],[-22,1.8],[-36.4,1.3],[-38.2,5],[-36.4,40]],YUGP=[[-38.8,-10],[-37.4,18],[-35.9,50],[-35,72],[-34,96]];
// у Исаакия своя карта высот и ступени портика
import {porch,inWin} from './isaac_def.js';const floor0=Ground.prototype.floor;Ground.prototype.floor=function(x,z,y){const a=x-CX,H=this.o.walk.H;return H&&inWin(a,z)?porch(a,z)??H[Math.min(699,Math.floor((a-50)*2))*700+Math.min(699,Math.floor((z-150)*2))]/100:floor0.call(this,x,z,y)};
// (здесь, а не в dome.js: иначе карта тянет за собой мегабайт скульптур)
// профиль: радиус стекла на высоте y
const DP=[[4.12,0],[4.13,1.6],[4.0,3.2],[3.65,4.9],[3.12,6.5],[2.5,7.8],[2.18,8.4]],DS=DP.map((p,i)=>{const a=DP[Math.max(0,i-1)],b=DP[Math.min(6,i+1)];return i?(b[0]-a[0])/(b[1]-a[1]):0});
export const dr=y=>{let i=0;while(i<5&&y>DP[i+1][1])i++;const[a,ya]=DP[i],[b,yb]=DP[i+1],h=yb-ya,t=Math.max(-.2,(y-ya)/h),t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*a+(t3-2*t2+t)*h*DS[i]+(-2*t3+3*t2)*b+(t3-t2)*h*DS[i+1]};
