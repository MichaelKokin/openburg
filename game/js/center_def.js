// ─── Центр: координаты и правила, где можно ходить. Геометрия лежит отдельно (center.js) и грузится, только когда туда едешь. ───
export const CX=-2600,CW=-3.3;
// Дом Зингера: своя сетка. u — вдоль канала на север, v — на запад, начало — угол Невского и канала
export const SG={o:[1326.6,87.6],u:[.2,-.98],v:[-.98,-.2],dome:[5,4.9],R:4.15,fl:26,pt:3.84,pl:3.95,ter:[12.6,23.4,2.9,15.2],tfl:27.2,ves:[1.1,6.1,11.76,16.76],vfl:.5,land:[2.8,5.1,9.15,12.4]};
// кресла-мешки под куполом: угол, радиус, куда смотрят (угол)
export const BAGS=[[2.76,3.0,3.1],[2.32,2.75,2.9],[4.98,3.05,4.9]];
const OBS=[...BAGS.map(([a,r])=>[Math.cos(a)*r,-Math.sin(a)*r,.56]),[0,0,.98],[Math.cos(3.578)*3.15,-Math.sin(3.578)*3.15,.3]];
export const sgW=(u,v)=>[CX+SG.o[0]+SG.u[0]*u+SG.v[0]*v,SG.o[1]+SG.u[1]*u+SG.v[1]*v];
export const sgL=(x,z)=>{const a=x-CX-SG.o[0],b=z-SG.o[1];return[a*SG.u[0]+b*SG.u[1],a*SG.v[0]+b*SG.v[1]]};
export const VC=(SG.ves[2]+SG.ves[3])/2;
// комната дома Зингера: [имя, высота пола] или null; r — запас до стен
export function room(x,z,y,r=0){const[u,v]=sgL(x,z);if(y<12){if(u>SG.ves[0]+r&&u<SG.ves[1]-r&&v>SG.ves[2]+r&&v<SG.ves[3]-r)return['ves',SG.vfl];if(u>=SG.ves[1]-r-.01&&u<SG.ves[1]+.36+r&&Math.abs(v-VC)<.55-r*.7)return['ves',SG.vfl];if(u>=SG.ves[1]+.3&&u<SG.ves[1]+2.05-r&&Math.abs(v-VC)<.85-r*.8)return['lift',SG.vfl];return null}
 const[du,dv]=SG.dome,a=u-du,b=v-dv,T=SG.ter,L=SG.land;if(y>SG.fl+8)return Math.hypot(a,b)<.62-r?['ball',SG.fl+12.55]:null;if(r)for(const o of OBS)if(Math.hypot(a-o[0],b-o[1])<o[2]+r)return null;if(Math.hypot(a,b)<SG.R-.5-r)return['dome',SG.fl];const bt=v-SG.pt,al=u-SG.pl;
 if(Math.abs(bt)<.62-r*.6&&a>0&&u<T[0]+r+.02){const t=(u-du-SG.R*.9)/(T[0]-du-SG.R*.9);return['ter',t<=0?SG.fl:SG.fl+(SG.tfl-SG.fl)*Math.min(1,Math.ceil(t*5)/5)]}
 if(u>T[0]-.02+r&&u<T[1]-r&&v>T[2]+r&&v<T[3]-r)return['ter',SG.tfl];
 if(b>0&&Math.abs(al)<.62-r*.6&&v<L[2]+r+.02)return['dome',SG.fl];
 if(v>=L[2]+r*.9&&v<L[3]-r&&u>L[0]+r&&u<L[1]-r)return['land',SG.fl];if(v>=L[3]-r-.01&&v<L[3]+.36+r&&Math.abs(al)<.55-r*.7)return['land',SG.fl];if(v>=L[3]+.3&&v<L[3]+2.05-r&&Math.abs(al)<.85-r*.8)return['lift',SG.fl];return null}
// лифт: из нижней кабины в верхнюю, с тем же местом и поворотом
export function liftMap(x,z,yaw,up){const[u,v]=sgL(x,z),f=[Math.sin(yaw),-Math.cos(yaw)];let du=f[0]*SG.u[0]+f[1]*SG.u[1],dv=f[0]*SG.v[0]+f[1]*SG.v[1],U,W;if(up){U=SG.pl+(VC-v);W=SG.land[3]+(u-SG.ves[1]);[du,dv]=[-dv,du]}else{U=SG.ves[1]+(v-SG.land[3]);W=VC-(u-SG.pl);[du,dv]=[dv,-du]}const p=sgW(U,W),g=[du*SG.u[0]+dv*SG.v[0],du*SG.u[1]+dv*SG.v[1]];return{x:p[0],z:p[1],yaw:Math.atan2(g[0],-g[1])}}
const inR=(r,x,z)=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
export const inPoly=(W,x,z)=>{if(!inR(W[0],x-CX,z))return false;for(let i=1;i<W.length;i++)if(inR(W[i],x-CX,z))return false;return true};
// тротуар у Зингера: вдоль Невского и вдоль канала
const NEV=(x,z,r)=>{const[u,v]=sgL(x,z);return u>-7.9+r&&u<-.95-r&&v>-5.2+r&&v<56-r||v>-5.2+r&&v<-.95-r&&u>-7.9+r&&u<78-r||u+v>-2&&u+v<2.2-r&&u>-2&&v>-2};
export class Ground{constructor(o){this.o=o;this.g=new Map();for(const c of o.circ){const k=c[2]+.5;for(let i=Math.floor((c[0]-k)/3);i<=Math.floor((c[0]+k)/3);i++)for(let j=Math.floor((c[1]-k)/3);j<=Math.floor((c[1]+k)/3);j++){const e=i*8192+j;(this.g.get(e)??this.g.set(e,[]).get(e)).push(c)}}}
 free(x,z,r,y){if(x>CX+800){const q=room(x,z,y,r);if(q)return true;if(y>12||!NEV(x,z,r))return false}else{if(!inPoly(this.o.walk,x,z))return false}for(const c of this.g.get(Math.floor(x/3)*8192+Math.floor(z/3))??[])if(Math.hypot(x-c[0],z-c[1])<c[2]+r)return false;return true}
 floor(x,z,y){if(x>CX+800){const q=room(x,z,y,0);if(q)return q[1];return y>12?SG.fl:0}const i=Math.floor((x-CX+230)*2),j=Math.floor((z+230)*2);if(i<0||j<0||i>919||j>919)return 0;return this.o.road[i*920+j]?-.13:0}}
// дорожки для прохожих и полосы для машин, местные метры
export const PATHS=[[[-180,47],[-122,4.5],[-88,-20.5],[-47,-51],[-30,-66],[-14,-77.5],[14,-97.5],[41,-116.5]],[[-52,-15.5],[-10,-46.5],[47,-88.5],[80,-112]],[[-10,-46],[17,-10],[21.5,1],[18,12],[6,18.5],[-7,16],[-19,3],[-41,-26]],[[12,18],[35,52],[62,92],[92,138]],[[2,72],[38,48.5],[107,1],[134,-17]],[[49,-86],[108,0],[133,30]]];
export const ROADS=[[[-205,73],[-130,21],[-62,-27],[0,-70],[60,-110],[205,-209]]];
export const NEVP=[[-4.2,54],[-4.2,-3]],CANP=[[-3.4,-3],[74,-3]];
export const NEVR=[[-21.6,-165],[-21.6,235]];
// у Исаакия своя карта высот и ступени портика
import {porch,inWin} from './isaac_def.js';const floor0=Ground.prototype.floor;Ground.prototype.floor=function(x,z,y){const a=x-CX,H=this.o.walk.H;return H&&inWin(a,z)?porch(a,z)??H[Math.min(699,Math.floor((a-50)*2))*700+Math.min(699,Math.floor((z-150)*2))]/100:floor0.call(this,x,z,y)};
