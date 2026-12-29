// Пешеходная часть квартала Зингера. Координаты центра, до сдвига CX.
// Оси перехода и дорожек берём с карты. В сквере художник уточнил их по панорамам.
// Здесь нет мешей, атласов и сетевых запросов.
import {CX,sgL,sgW,kazP} from './center_def.js';
import {paths} from './kanal_data.js';
import {TEXTS} from './books.js';
import {DOR,PE,PW,LAV,URN,FONT} from './kazan_plan.js';

const {hypot,min,max,floor}=Math;
const plan=([x,z])=>kazP(x,z);
const local=(u,v)=>{const [x,z]=sgW(u,v);return [x-CX,z]};
const UV=([x,z])=>sgL(x+CX,z);
const at=(x,z,a,b)=>{
 const dx=b[0]-a[0],dz=b[1]-a[1],t=max(0,min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));
 return [a[0]+t*dx,a[1]+t*dz]
};
const key=(x,z)=>floor(x/8)*4096+floor(z/8);
function segments(grid,points,width,kind){
 for(let i=1;i<points.length;i++){
  const [x,z]=points[i-1],[u,v]=points[i],a=u-x,b=v-z,k=a*a+b*b;
  if(!k)continue;
  const seg={x,z,a,b,k,width,kind};
  for(let i=floor((min(x,u)-width)/8);i<=floor((max(x,u)+width)/8);i++)
   for(let j=floor((min(z,v)-width)/8);j<=floor((max(z,v)+width)/8);j++){
    const id=i*4096+j;
    if(!grid.has(id))grid.set(id,[]);
    grid.get(id).push(seg)
   }
 }
}
// В этой модели две полосы зебры смещены от оси OSM на 1–2 м (nevskiy.js).
export const zebra=paths.crossing.map(q=>{
 const [u]=UV(q);
 return local(u,1.6+.3*max(0,min(1,(u+35.13)/26.45)))
});
export const routes={zebra,south:paths.south,bridge:paths.bridge,east:PE.map(plan),west:PW.map(plan),
 steps:[plan([.5,-59]),...paths.steps.slice(0,3).reverse()]};
export function district(){
 const grid=new Map(),walls=[],seats=[];
 // Допуски от оси в метрах. Узкие концы не дают выйти за парапет или срезать по проезжей части.
 segments(grid,zebra,2.85,'cross');
 segments(grid,paths.south,1.63,'south');
 segments(grid,paths.bridge,1.23,'bridge');
 for(const [line,width] of DOR)segments(grid,line.map(plan),width-.3,'garden');
 segments(grid,routes.steps,1.22,'square');
 const block=(p,r)=>walls.push([...p,r]);
 block(plan(FONT),FONT[2]+.06);
 for(const q of URN)block(plan(q),.24);
 for(const q of LAV){
  const [x,z]=plan(q);
  let d=Infinity,dx,dz;
  for(const line of [routes.east,routes.west])for(let i=1;i<line.length;i++){
   const [u,v]=at(x,z,line[i-1],line[i]),len=hypot(u-x,v-z);
   if(len<d){d=len;dx=(u-x)/len;dz=(v-z)/len}
  }
  // Две скамейки на внешней стороне дуги стоят в карманах за основной полосой.
  if(d>3.7)segments(grid,[[x+dx,z+dz],[x+d*dx,z+d*dz]],.96,'garden');
  seats.push({x:x+CX+dx*.17,z:z+dz*.17,yaw:Math.atan2(dx,-dz)});
  for(const a of [-.7,0,.7])block([x+dx*.13+a*dz,z+dz*.13-a*dx],.4)
 }
 // Мачта у светофора и чугунные столбы на южном углу.
 block(local(-36.1,7.1),.29);
 function free(X,z,r){
  const x=X-CX,cell=grid.get(key(x,z));
  if(!cell)return false;
  let ok=false;
  for(const e of cell){
   const u=x-e.x,v=z-e.z,f=max(0,min(1,(u*e.a+v*e.b)/e.k));
   if(e.width<=r||(u-f*e.a)**2+(v-f*e.b)**2>(e.width-r)**2)continue;
   if(e.kind==='garden'||e.kind==='south'){
    const [a,b]=sgL(X,z);if(a>-35.2+.0417*b-r)continue
   }
   ok=true;break
  }
  if(!ok)return false;
  for(const [a,b,w] of walls)if((x-a)**2+(z-b)**2<(w+r)**2)return false;
  return true
 }
 return {free,seats}
}

// Действия появляются только по взгляду. На соседних скамейках можно просто сидеть.
export function garden(d,{G,ui,snd,add,BOOKS,shoot}){
 const {seats}=d,p=G.p,pair=seats[2],reader=seats[11];
 const offset=(s,t)=>({x:s.x+Math.cos(s.yaw)*t,z:s.z+Math.sin(s.yaw)*t,yaw:s.yaw});
 const guest=(s,t,h,b,k,hold)=>add({...offset(s,t),zone:'cen',role:'garden',quiet:2,
  y:0,h2:.475,yaw:Math.PI-s.yaw,h,b,k,hold});
 const two=[guest(pair,-.44,'f09','f08','sittalk'),guest(pair,.44,'m07','m05','sit')];
 const i=BOOKS.findIndex(b=>b[0]==='Белый'&&b[1]==='Петербург');
 const book=guest(reader,-.44,'m17','m13','sitread','book'+i);
 function sit(s){
  G.go=null;G.sit={x:s.x,z:s.z,y:.475,ox:p.x,oz:p.z,quiet:1};
  p.yaw=s.yaw;p.pit=-.04
 }
 function join(){
  const j=G.hand?.book;
  const beside=()=>sit(offset(reader,.44));
  const open=id=>{beside();snd.page();ui.rd.open(id,BOOKS[id])};
  const own=Number.isInteger(j)&&j!==i&&BOOKS[j]&&TEXTS[j];
  ui.talk('На скамейке','Сосед придержал пальцем страницу. На обложке — «Петербург».',[
   ['Почитать вдвоём',()=>open(i)],
   ...own?[[`Почитать рядом «${BOOKS[j][1]}»`,()=>open(j)]]:[],
   ['Просто посидеть',()=>{beside();ui.close()}],
   ['Пойти дальше',()=>ui.close()]])
 }
 function portrait(){
  if(G.anim)return;
  G.go=null;p.yaw=Math.atan2(pair.x-p.x,p.z-pair.z);
  p.pit=-Math.atan2(.59,hypot(pair.x-p.x,pair.z-p.z));
  G.take('cam',1);shoot()
 }
 d.targets=A=>{
  if(G.tk||G.sit||G.cr||p.y>1||p.z<116||p.z>195)return;
  if(!G.anim&&hypot(pair.x-p.x,pair.z-p.z)>1.55)
   for(const n of two)A(n.x,n.z,3.8,'Сфотографировать двоих',portrait,.6);
  A(book.x,book.z,2.4,'Присесть к читателю',join,.6);
  for(const s of seats)if(s!==pair&&s!==reader&&Math.abs(s.x-p.x)<=1.75&&Math.abs(s.z-p.z)<=1.75)A(s.x,s.z,1.75,'Присесть',()=>sit(s),-.25)
 }
}
