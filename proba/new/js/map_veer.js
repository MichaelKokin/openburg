// Веер: тесные места расходятся, чтобы были видны и значки, и названия.
// I: [{x,y,l,t,r,b}] — точка на экране и коробка вокруг неё; wall — края, no — чужие прямоугольники,
// from — откуда начать, tries — сколько раз попробовать с разного начала и взять то, где разошлись меньше всего.
const {abs,min,max,hypot,sin,cos}=Math;
export function veer(I,{wall,no=[],from,n=200,tries=1}={}){let best=null;for(let k=0;k<tries;k++){const r=one(I,wall,no,from,n,k);if(!best||r.ok>best.ok||r.ok===best.ok&&r.far<best.far)best=r}return best}
// Полками: на маленьком экране веер с подписями не помещается. Тогда места встают рядами, как открытки на полках, примерно в том порядке,
// в каком они на карте. Полки обходят плакат, книгу и кнопки. Возвращает то же, что veer, или null, если не поместились
export function polki(I,{wall,no=[],gap=3}){const n=I.length,W=I.map(a=>a.r-a.l+gap),H=I.map(a=>a.b-a.t+gap),B=wall[3]+gap;let best=null;
 const free=(y,h)=>{let L=[[wall[0],wall[2]+gap]];for(const z of no)if(z[1]<y+h-gap&&z[3]>y)L=L.flatMap(([a,b])=>[[a,min(b,z[0])],[max(a,z[2]),b]].filter(q=>q[1]-q[0]>40));return L};
 for(let t=0;t<72;t++){const O=I.map((a,i)=>a.y+(t?sin(i*12.9+t*7.3)*(10+t*1.4):0)),R=[...I.keys()].sort((a,b)=>O[a]-O[b]),need=[1,.8,.64][t%3];
  for(const y0 of[0,12,28,48,72]){const P=[],Q=[...R];let y=wall[1]+y0,sum=0;
   for(let g=0;Q.length&&g<14;g++){let S=null,h=H[Q[0]];for(let e=0;e<4;e++){const T=[];S=[];for(const[a,b]of free(y,h)){const r=[];let w=0;for(const i of Q){if(T.includes(i))continue;if(w+W[i]>(b-a)*(r.length?need:1))break;w+=W[i];r.push(i);T.push(i)}if(r.length)S.push([a,b,r])}const m=max(h,...T.map(i=>H[i]));if(m===h)break;h=m}
    if(y+h>B)break;if(!S.length){y+=10;continue}
    for(const[a,b,r]of S){r.sort((p,q)=>I[p].x-I[q].x);const X=r.map(i=>I[i].x+I[i].l);let c=a;r.forEach((i,k)=>{X[k]=max(c,X[k]);c=X[k]+W[i]});c=b;for(let k=r.length-1;k>=0;k--){X[k]=min(c-W[r[k]],X[k]);c=X[k]}r.forEach((i,k)=>{P[i]=[X[k]-I[i].l-I[i].x,y+h-gap-I[i].b-I[i].y];sum+=hypot(...P[i])**1.6;Q.splice(Q.indexOf(i),1)})}y+=h}
   if(!Q.length&&(!best||sum<best.sum))best={off:P,ok:true,far:max(...P.map(o=>hypot(...o))),sum,mid:P.reduce((s,o)=>s+hypot(...o),0)/n}}}
 return best}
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
