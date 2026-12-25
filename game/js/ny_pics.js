// Праздник: надписи мелом для доски в баре. Кладём в пустые хвосты полок атласа: лист не растёт, чужие картинки не двигаются
const TXT=[['nym0','31 декабря',58],['nym1','работаем до',54],['nym2','последнего гостя',52],['nym3','(это, кажется, вы)',42]];
export const DOSKA='#1b1d1e';
export function nyPics(A,L,AW,AH,F){const w=356,h=62,R=new Map();for(const e of L){const q=R.get(e.y)??{x:0,h:0};q.x=Math.max(q.x,e.x+e.w+4);q.h=Math.max(q.h,e.h);R.set(e.y,q)}
 for(const[n,t,s]of TXT){const q=[...R].filter(([,q])=>q.h>=h&&AW-q.x>=w+8).sort((a,b)=>a[1].h-b[1].h)[0];if(!q)return;const[y,r]=q,x=r.x+4;r.x+=w+8;
  const e={n,w,h,x,y,r:[(x+.5)/AW,(y+.5)/AH,(x+w-.5)/AW,(y+h-.5)/AH],d:c=>{c.fillStyle=DOSKA;c.fillRect(-3,-3,w+6,h+6);F(c,'400 $ Neucha,cursive',s,'#f1efe6',t,w/2,h/2,'center',w-16);
   // меловая крошка: буквы неровные
   let k=n.charCodeAt(3)*977+7;const rn=()=>(k=k*16807%2147483647)/2147483647;c.globalAlpha=.55;c.fillStyle=DOSKA;for(let i=0;i<420;i++)c.fillRect(rn()*w,rn()*h,1+rn()*1.6,1);c.globalAlpha=.05;c.fillStyle='#fff';for(let i=0;i<8;i++){c.beginPath();c.ellipse(rn()*w,rn()*h,30+rn()*60,5+rn()*9,rn()*3,0,7);c.fill()}c.globalAlpha=1}};A[n]=e;L.push(e)}}
