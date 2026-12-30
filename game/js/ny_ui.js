// Праздник: кнопка «Новый год» на карте и в игре (клавиша G), снег и огни на карте города. Сам праздник — ny.js
import {PLACES} from './places.js';
import {g2} from './bayty.js';
const $=i=>document.getElementById(i),{min,max,sin,cos,PI}=Math;
// ёлочка: выключена — силуэт, включена — с огоньками
const ICO='<svg viewBox="0 0 24 28" aria-hidden="true"><path class="e" d="M12 4.2c.5 2.1 2.2 4 4.3 5.3-.7.4-1.4.5-2.2.5 1 1.9 2.7 3.6 4.9 4.7-.8.5-1.8.7-2.8.7 1.2 2.3 3 4.3 5.3 5.6-2.6 1.5-6 2.1-9.5 2.100s-6.9-.6-9.5-2.100c2.3-1.3 4.1-3.3 5.3-5.6-1 0-2-.2-2.8-.7 2.2-1.1 3.9-2.8 4.9-4.7-.8 0-1.5-.1-2.2-.5 2.1-1.3 3.8-3.2 4.3-5.300z"/><path class="e" d="M10.8 22.900h2.400v3.300h-2.400z"/><path class="z" d="m12 .8 1 2.1 2.3.3-1.7 1.6.4 2.3-2-1.1-2 1.1.4-2.3-1.7-1.6 2.3-.3z"/><g class="o"><circle cx="9.7" cy="12.2" r="1.15"/><circle cx="14.1" cy="14.6" r="1.15"/><circle cx="8.3" cy="18" r="1.15"/><circle cx="13.3" cy="19.6" r="1.15"/><circle cx="17.2" cy="20" r="1.15"/></g></svg>';
export function nyKnopka(G,ui){const M=ui.map2,mk=(id,h)=>{const b=document.createElement('button');b.type='button';b.id=id;b.className='nyb';b.innerHTML=h;b.onclick=()=>{G.setNy(!G.ny);b.blur()};return b},A=mk('ny',ICO+'<span>Новый год</span>'),B=mk('bny','<kbd>G</kbd>'+ICO+'<span>Новый год</span>');$('zoom').append(A);$('bw').after(B);
 addEventListener('keydown',e=>{if(e.code!=='KeyG'||e.repeat||e.ctrlKey||e.metaKey||e.altKey||!G.play||ui.open||/^(INPUT|TEXTAREA)$/.test(e.target.tagName))return;G.setNy(!G.ny)});
 const yard=PLACES.find(p=>p.id==='vino'),normal=yard.go,winter=[...normal,['ogonek','За флигелем']];
 function cards(){
  yard.go=G.ny?winter:normal;
  if(M.cur===yard)ui.place(yard);
  for(const p of G.MS?.list??[]){
   if(!p.map?.ny)continue;
   const i=M.M.findIndex(m=>m.p===p);
   if(G.ny&&i<0)M.add(p);
   if(!G.ny&&i>=0){
    if(M.cur===p)M.sel(null);
    M.M[i].b.remove();M.M.splice(i,1);M.hk='';M.fc=null;M.moved=1;
    if(M.J){M.lit();M.fit(1)}
   }
  }
 }
 const show=()=>{cards();for(const b of[A,B]){b.setAttribute('aria-pressed',!!G.ny);b.title=G.ny?'Вернуть обычный день':'Город в ночь на первое января'}document.body.classList.toggle('ny',!!G.ny);M.dirty=1;sneg()};G.onNy=show;M.ny={on:()=>!!G.ny,city:(g,o)=>{if(G.ny)karta(M,g,o)},over:(g,z)=>elki(M,g,z)};
 // ── снег над картой ──
 const c=document.createElement('canvas');c.id='nysn';c.setAttribute('aria-hidden','true');$('glint').after(c);const q=g2(c);let run=0,F=[],last=0;
 function sneg(){if(!G.ny||M.still){run=0;q.clearRect(0,0,c.width,c.height);return}if(run)return;run=1;const n=innerWidth<760?90:230;F=Array.from({length:n},()=>({x:Math.random(),y:Math.random(),r:.7+Math.random()**3*2.5,a:Math.random()*6.3}));requestAnimationFrame(step)}
 function step(ts){if(!run)return;requestAnimationFrame(step);if(document.hidden||!M.on||M.S.scrollTop>innerHeight||ts-last<30)return;const dt=min(.08,(ts-last)/1000||.03),w=innerWidth,h=innerHeight,d=min(2,devicePixelRatio||1);last=ts;if(c.width!==(w*d|0)||c.height!==(h*d|0)){c.width=w*d|0;c.height=h*d|0}q.setTransform(d,0,0,d,0,0);q.clearRect(0,0,w,h);q.fillStyle='#f6f8ff';for(const f of F){f.y+=dt*(.022+f.r*.017);f.a+=dt*.8;f.x+=dt*(.004+sin(f.a)*.007);if(f.y>1.02){f.y=-.02;f.x=Math.random()}if(f.x>1.02)f.x-=1.04;q.globalAlpha=.34+.5*f.r/3.2;q.beginPath();q.arc(f.x*w,f.y*h,f.r,0,7);q.fill()}q.globalAlpha=1}
 show()}
// тёплая точка света, рисуется один раз
let T=null;const dot=()=>{if(T)return T;T=document.createElement('canvas');T.width=T.height=32;const g=g2(T),l=g.createRadialGradient(16,16,0,16,16,16);l.addColorStop(0,'rgba(255,206,120,.85)');l.addColorStop(.3,'rgba(255,176,84,.28)');l.addColorStop(1,'rgba(255,160,70,0)');g.fillStyle=l;g.fillRect(0,0,32,32);return T};
const ELKI=[[30.3385,59.9349,22],[30.35485,59.93872,22],[30.3063,59.9335,20],[30.3252,59.9508,20]];// Манежная, сквер у Маяковского, Исаакиевская, Петропавловка
// город под снегом. Рисуется поверх готовой плитки карты (map.js draw): o.M ставит координаты города, o.L — что попало в плитку.
// Всё случайное берём из самих точек, иначе на стыках плиток будет шов
function karta(K,g,{v,w,h,d,R,L,M,fill,z}){const mb=innerWidth<760,I=1/v.s,E=()=>g.setTransform(d,0,0,d,0,0);
 // Нева подо льдом
 g.save();M();g.clip(L.water,'evenodd');g.globalCompositeOperation='color';g.fillStyle='#a3b4d2';fill();g.globalCompositeOperation='multiply';g.fillStyle='#cdd6ee';fill();g.globalCompositeOperation='source-over';
 for(let i=0;i<K.gl.length;i++){const[x,y,a,k]=K.gl[i],r=(9+k*17)*(i%5===0?2.1:1),n=5+i%3;if(x+r*2<R[0]||x-r*2>R[2]||y+r*2<R[1]||y-r*2>R[3])continue;g.fillStyle=i%3?'rgba(238,243,255,.30)':'rgba(238,243,255,.16)';g.beginPath();for(let j=0;j<n;j++){const u=a+j*2*PI/n,e=r*(.68+.42*sin(a*7+j*2.3));j?g.lineTo(x+cos(u)*e*1.35,y+sin(u)*e):g.moveTo(x+cos(u)*e*1.35,y+sin(u)*e)}g.closePath();g.fill()}
 g.strokeStyle='rgba(246,249,255,.5)';g.lineWidth=9*I;g.stroke(L.water);g.restore();
 // снег на крышах вдоль улиц и в парках
 g.save();M();g.lineJoin=g.lineCap='round';g.globalCompositeOperation='screen';g.fillStyle='rgba(168,190,232,.72)';g.fill(L.park,'evenodd');for(const[k,l,a]of[['b',58,.13],['a',84,.12],['a',46,.10]]){g.strokeStyle=`rgba(168,188,236,${a})`;g.lineWidth=l;g.stroke(L.rd[k])}g.restore();
 // окна теплее
 g.save();E();g.globalCompositeOperation='lighter';const t=dot(),e=min(22,max(6,v.s*17));g.globalAlpha=.55;for(const q of L.win){if(q[2]===2||(mb||z<1.2)&&(q[0]*3|0)&1)continue;const x=(q[0]-v.x)*v.s+w/2,y=(q[1]-v.y)*v.s+h/2;if(x>-9&&y>-9&&x<w+9&&y<h+9)g.drawImage(t,x-e/2,y-e/2,e,e)}g.restore();
 // гирлянды над большими улицами
 g.save();M();g.lineCap='round';const p=9*I;[['#ffe2a2',0],['#ff9a7a',1],['#ffd27a',2],['#a9d8ff',3]].forEach(([c,i])=>{g.strokeStyle=c;g.globalAlpha=.9;g.lineWidth=(mb?1.8:2.3)*I;g.setLineDash([.01,p*4]);g.lineDashOffset=-i*p;g.stroke(L.rd.a)});g.restore()}
// городские ёлки: на верхнем холсте, вместе со шпилями и подписями
function elki(K,g,z){const mb=innerWidth<760;for(const[a,b,k]of ELKI){const q=K.X(K.ll(a,b)),e=k*min(1.7,max(.7,z))*(mb?.72:1);if(q[0]<-e||q[1]<-e||q[0]>innerWidth+e||q[1]>innerHeight+2*e||K.B?.some(r=>q[0]+e*.35>r[0]&&q[0]-e*.35<r[2]&&q[1]>r[1]&&q[1]-e<r[3]))continue;elka(g,q[0],q[1],e)}}
function elka(g,x,y,h){g.save();g.translate(x,y);g.scale(h/28,h/28);const l=g.createRadialGradient(0,-8,0,0,-8,26);l.addColorStop(0,'rgba(255,200,110,.55)');l.addColorStop(1,'rgba(255,190,90,0)');g.fillStyle=l;g.fillRect(-26,-34,52,52);g.fillStyle='#17402f';for(const[a,b,c]of[[0,-11,9.5],[-7,-18,7.2],[-14,-25,4.8]]){g.beginPath();g.moveTo(0,b);g.quadraticCurveTo(c*.35,(a+b)/2,c,a);g.quadraticCurveTo(0,a+2.5,-c,a);g.quadraticCurveTo(-c*.35,(a+b)/2,0,b);g.fill()}g.strokeStyle='rgba(240,246,255,.75)';g.lineWidth=1.1;for(const[a,c]of[[-.2,8.5],[-7.2,6.2],[-14.2,3.9]]){g.beginPath();g.moveTo(-c,a);g.quadraticCurveTo(0,a+2.5,c*.3,a+.8);g.stroke()}const C=['#ffd36b','#ff6a4a','#8fe0a0','#ffd36b','#7db8ff','#ff6a4a','#ffd36b'];[[-3,-3],[3.5,-2],[0,-8],[-3.5,-10],[3,-13],[-1.5,-16],[1.5,-19]].forEach(([a,b],i)=>{g.fillStyle=C[i];g.beginPath();g.arc(a,b,1.05,0,7);g.fill()});g.fillStyle='#ffd257';g.beginPath();for(let i=0;i<10;i++){const u=-PI/2+i*PI/5,r=i%2?1.3:3;g.lineTo(cos(u)*r,-26+sin(u)*r)}g.fill();g.restore()}
