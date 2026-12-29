// Скульптура собора, памятника Николаю I и львов дома Лобанова-Ростовского. Сетки вылеплены по фотографиям
// (tools/src/isaac_sculpt.mjs), здесь они становятся бронзой: чёрные впадины, бурая середина, светлая патина
// на том, что смотрит в небо. y=0 — подножие, лицом к +z; рельефы фронтонов и дверей лежат на плоскости z=0
import {M,mixc} from './mesh.js';import SD,{SM} from './isaac_stat_data.js';
const {PI,sin,cos,max,min}=Math;
// чтец сеток: свой для каждого файла с данными (Исаакий, Казанский)
export const skulpt=(SD,SM)=>{let SB=null;const bytes=()=>{if(!SB){const a=atob(SD);SB=new Uint8Array(a.length);for(let i=0;i<a.length;i++)SB[i]=a.charCodeAt(i)}return SB};return(m,k,o={})=>statue0(m,k,o,SM,bytes)};
export const statue=skulpt(SD,SM);
// o: c0 — в глубине, c1 — на свету, up — сколько решает наклон к небу, mir — зеркально, s — размер, mat и a — материал
function statue0(m,k,o,SM,bytes){m.push();if(o.s)m.S(o.s);
 if(k==='shell'){m.set(M.CONCRETE,mixc(o.c0,o.c1,.6));for(let i=-3;i<=3;i++){const a=PI/2+i*.36;m.tube([[0,.15,.1],[cos(a)*.7,.15+sin(a)*.6,.2],[cos(a)*1.15,.15+sin(a)*1.05,.08]],t=>.13-.05*t,4)}m.pop();return}
 const[off,n,ni,sc]=SM[k],u=bytes(),d=new DataView(u.buffer),i8=new Int8Array(u.buffer),X=o.mir?-1:1,{c0,c1}=o,cm=o.cm??mixc(c0,c1,.38),up=o.up??.62,s=m.n;m.set(o.mat??M.TIN,c1,o.a??.15);
 for(let i=0;i<n;i++){const q=off+i*6,w=off+n*6+i*3,x=d.getInt16(q,1)/sc*X,y=d.getInt16(q+2,1)/sc,z=d.getInt16(q+4,1)/sc,a=i8[w]/127*X,b=i8[w+1]/127,c=i8[w+2]/127,ao=u[off+n*9+i]/255,p=.5+.5*sin(x*1.9+z*2.3+sin(y*1.4)*1.8),t=min(1,max(0,(ao*1.28-.16)*(1-up+up*max(0,b*.72+.42))*(.80+.42*p)));
  m.c=t<.5?mixc(c0,cm,t*2):mixc(cm,c1,t*2-1);m.v(x,y,z,a,b,c,x+z*.7,y)}
 const io=off+n*10;for(let i=0;i<ni;i+=3){const a=s+d.getUint16(io+i*2,1),b=s+d.getUint16(io+i*2+2,1),c=s+d.getUint16(io+i*2+4,1);X>0?m.tri(a,b,c):m.tri(a,c,b)}m.pop()}
