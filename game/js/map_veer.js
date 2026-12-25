// Веер: тесные места расходятся, чтобы были видны и значки, и названия.
// I: [{x,y,l,t,r,b}] — точка на экране и коробка вокруг неё; wall — края, no — чужие прямоугольники,
// from — откуда начать, tries — сколько раз попробовать с разного начала и взять то, где разошлись меньше всего.
const {abs,min,max,hypot,sin,cos}=Math;
export function veer(I,{wall,no=[],from,n=200,tries=1}={}){let best=null;for(let k=0;k<tries;k++){const r=one(I,wall,no,from,n,k);if(!best||r.ok>best.ok||r.ok===best.ok&&r.far<best.far)best=r}return best}
function one(I,wall,no,from,n,k){
 const mx=I.reduce((s,a)=>s+a.x,0)/I.length,my=I.reduce((s,a)=>s+a.y,0)/I.length,e=[0,.5,0,1,.25,.8][k%6],j=k<2?.01:6+k*3,P=I.map((a,i)=>[a.x+(from?.[i]?.[0]??0)+(a.x-mx)*e+sin(i*2.4+k*1.7)*j,a.y+(from?.[i]?.[1]??0)+(a.y-my)*e+cos(i*2.4+k*2.9)*j]),W=k%2?1.6:1.25;let bad=0;
 for(let t=0;t<n;t++){bad=0;const f=!from&&t<n*.55?.05*(1-t/(n*.55)):0;
  for(let i=0;i<I.length;i++)for(let j=0;j<i;j++){const a=I[i],b=I[j],p=P[i],q=P[j],ox=min(p[0]+a.r-q[0]-b.l,q[0]+b.r-p[0]-a.l),oy=min(p[1]+a.b-q[1]-b.t,q[1]+b.b-p[1]-a.t);if(ox<=0||oy<=0)continue;bad=max(bad,min(ox,oy));
   // толкаем туда, где ближе разойтись; с первой попытки кто западнее, остаётся западнее
   if(ox<oy*W){const s=((k?p[0]-q[0]:a.x-b.x)||p[0]-q[0]||1)>0?.5:-.5;p[0]+=ox*s;q[0]-=ox*s}else{const s=(p[1]+(a.t+a.b)/2-q[1]-(b.t+b.b)/2||1)>0?.5:-.5;p[1]+=oy*s;q[1]-=oy*s}}
  for(let i=0;i<I.length;i++){const a=I[i],p=P[i];if(f){p[0]+=(a.x-p[0])*f;p[1]+=(a.y-p[1])*f}
   // из-под плаката и книги выходим в ту сторону, где есть место
   for(const z of no){const l=p[0]+a.r-z[0],r=z[2]-p[0]-a.l,u=p[1]+a.b-z[1],d=z[3]-p[1]-a.t;if(min(l,r,u,d)<=0)continue;const C=wall?[z[0]-(a.r-a.l)<wall[0]?1e4:0,z[2]+(a.r-a.l)>wall[2]?1e4:0,z[1]-(a.b-a.t)<wall[1]?1e4:0,z[3]+(a.b-a.t)>wall[3]?1e4:0]:[0,0,0,0],L=[l+C[0],r+C[1],u+C[2],d+C[3]],m=min(...L);bad=max(bad,min(l,r,u,d));if(m===L[0])p[0]-=l;else if(m===L[1])p[0]+=r;else if(m===L[2])p[1]-=u;else p[1]+=d}
   if(wall){p[0]=max(wall[0]-a.l,min(wall[2]-a.r,p[0]));p[1]=max(wall[1]-a.t,min(wall[3]-a.b,p[1]))}}
  if(bad<.5&&!f)break}
 const off=P.map((p,i)=>[p[0]-I[i].x,p[1]-I[i].y].map(v=>abs(v)<.5?0:v));return{off,ok:bad<1.5,far:max(0,...off.map(o=>hypot(...o)))}}
