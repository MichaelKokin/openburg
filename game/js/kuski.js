// Мир по кускам — для телефона. Обычный Mesh держит всю улицу в памяти сразу (а пока растёт — и две её копии).
// Здесь каждый кусок (begin…end) сразу упаковывается ровно по размеру и уходит наружу, а ненужные рядом куски отбрасываются.
// Номера вершин остаются прежними (c.v0 — место куска в полном мире): по ним лежит посчитанный свет.
import {Mesh} from './mesh.js';import {CX} from './center_def.js';
const {min,max,hypot}=Math;
// вершина — 28 байт подряд: место (3 float), нормаль и материал (4 байта), uv (2 float), цвет (4 байта)
export const VB=28;
const CUT=new Uint8Array(128);for(const k of[22,39,40,41,90,92,97])CUT[k]=1;// вырезные материалы: их рисует программа 3 из shaders.js
const gcd=(a,b)=>b?gcd(b,a%b):a;
const all22=(m,a,b)=>{for(let i=a;i<b;i+=3){const k=m.nrm[m.idx[i]*4+3];if(CUT[k]&&(k!==22||m.uv[m.idx[i]*2+1]>6))return false}return true};// цветники (uv дальше 6) не прореживаем: это сплошной ковёр, а не карточки, и сквозь дыры видно, что под ним
export function pack(m,k,B=0){const {v0,v1,i0,i1,g0,g1,...o}=k,n=v1-v0,vb=new ArrayBuffer(n*VB),D=new Uint32Array(vb),P=new Uint32Array(m.pos.buffer),N=new Uint32Array(m.nrm.buffer),U=new Uint32Array(m.uv.buffer),C=new Uint32Array(m.col.buffer);
 for(let i=0,j=0,s=v0;i<n;i++,s++){D[j++]=P[s*3];D[j++]=P[s*3+1];D[j++]=P[s*3+2];D[j++]=N[s];D[j++]=U[s*2];D[j++]=U[s*2+1];D[j++]=C[s]}
 let io=0;const a0=i1-i0,g=g1-g0,I=new(n<65535?Uint16Array:Uint32Array)(a0+g+6);let j=0;
 // пустой треугольник: айфону нужно, чтобы каждый список начинался с чётного места, иначе он заводит себе вторую копию
 const even=()=>{if(j&1){I[j]=I[j+1]=I[j+2]=0;j+=3}};
 // сначала сплошное, потом вырезное: рисуются разными программами (shaders.js)
 for(const k of[0,1]){if(k){let cut=false;for(let i=i0;i<i1&&!cut;i+=3)cut=!!CUT[m.nrm[m.idx[i]*4+3]];if(cut)even();io=j}for(let i=i0;i<i1;i+=3){const v=m.idx[i];if((CUT[m.nrm[v*4+3]]|0)===k){I[j++]=v-v0;I[j++]=m.idx[i+1]-v0;I[j++]=m.idx[i+2]-v0}}}
 /* листву перемешиваем карточками: вдали рисуем только начало списка, и крона редеет ровно *//* у моста деревья и так дальние, карточки в них сосчитаны: если прореживать, от крон остаются клочья */const th=j>io&&k.zone!=='br'&&all22(m,i0,i1);if(th){const q=(j-io)/6|0,S=I.slice(io,io+q*6);let t=1;t=Math.max(1,Math.round(q*.618));while(gcd(t,q)>1)t++;for(let i=0;i<q;i++){const s=i*t%q*6;for(let c=0;c<6;c++)I[io+i*6+c]=S[s+c]}}
 if(g)even();const a=j;for(let i=0;i<g;i++)I[a+i]=m.gidx[g0+i]-v0;
 return{c:{...o,v0:B+v0,v1:B+v1,i0:0,i1:a,io,th,g0:0,g1:g},vb,ib:I.slice(0,a+g).buffer,w:I.BYTES_PER_ELEMENT}}
// «машины street» тянутся на всю улицу и рисовались бы всегда. Режем такие куски там, где соседние вершины ничем не связаны:
// порядок вершин прежний, зато то, что за спиной и далеко, отсекается
export function pieces(m,k){const {v0,v1,i0,i1,g0,g1}=k,n=v1-v0,P=m.pos;if(n<6000||k.name==='развод'||max(k.b[3]-k.b[0],k.b[5]-k.b[2])<45&&n<65000)return[k];
 const D=new Int32Array(n+2),run=(I,a,b)=>{for(let i=a;i<b;i+=3){const x=I[i]-v0,y=I[i+1]-v0,z=I[i+2]-v0,l=min(x,y,z),h=max(x,y,z);D[l+1]++;D[h+1]--}};run(m.idx,i0,i1);run(m.gidx,g0,g1);
 const box=()=>[1e9,1e9,1e9,-1e9,-1e9,-1e9],add=(b,q)=>[min(b[0],q[0]),min(b[1],q[1]),min(b[2],q[2]),max(b[3],q[3]),max(b[4],q[4]),max(b[5],q[5])],O=[],q=max(4000,n/16);let s=0,a=0,f=0,A=box(),Q=box();
 for(let i=0;i<=n;i++){s+=D[i];if(i&&!s){const B=add(A,Q);if(f>a&&(f-a>=q&&max(B[3]-B[0],B[5]-B[2])>40||i-a>60000)){O.push([a,f,A]);a=f;A=Q}else A=B;f=i;Q=box()}if(i<n)for(let c=0,j=(v0+i)*3;c<3;c++,j++){if(P[j]<Q[c])Q[c]=P[j];if(P[j]>Q[c+3])Q[c+3]=P[j]}}
 O.push([a,n,A]);if(O.length<2)return[k];
 const at=new Uint16Array(n);O.forEach((o,i)=>at.fill(i,o[0],o[1]));
 const sort=(I,a,b)=>{const L=O.map(()=>[]);for(let i=a;i<b;i+=3)L[at[I[i]-v0]].push(I[i],I[i+1],I[i+2]);let j=a;return L.map(q=>{const s=j;for(const v of q)I[j++]=v;return[s,j]})},I=sort(m.idx,i0,i1),E=sort(m.gidx,g0,g1);
 return O.map((o,i)=>({...k,v0:v0+o[0],v1:v0+o[1],b:o[2],i0:I[i][0],i1:I[i][1],g0:E[i][0],g1:E[i][1]})).filter(o=>o.i1>o.i0||o.g1>o.g0)}
export class Stream extends Mesh{
 constructor(keep,out){super();this.keep=keep;this.out=out;this.B=0;this.n0=0}
 grow(){const L=[this.pos,this.nrm,this.uv,this.col];super.grow();for(const a of L)a.buffer.transfer?.(0)}
 flush(){this.B+=this.n;this.n=this.ni=0;this.gidx.length=0}
 begin(n,z){this.end();this.flush();super.begin(n,z)}
 end(){if(!this.cur)return;super.end();const k=this.chunks.pop();if(k){this.n0=this.B+k.v0;if(this.keep(k))for(const q of pieces(this,k))this.out(pack(this,q,this.B))}this.flush()}}
// ── что нужно рядом с местом входа ──
const far=(b,L)=>L.reduce((a,p)=>Math.min(a,hypot(max(b[0]-p[0],0,p[0]-b[3]),max(b[2]-p[1],0,p[1]-b[5]))),1e9);
const LIT=/^(lit|podp)$/,ZING=/Зингер|Невский|терраса|Казанский|Спас/,ISA=/Исаак|сквер|всадник|камень|буквы|изгородь|ограда|львы|тумбы|Сенат|Николай|автобус/;
const KEEP={
 // s — Некрасова с дворами и барами, l — Литейный с «Подписными», b — Троицкий мост, '-' — только разметка залов
 m:{s:k=>k.zone!=='br'&&!LIT.test(k.zone),l:k=>LIT.test(k.zone),b:k=>k.zone==='br','-':()=>false},
 // a — Сенатская и Исаакий, b — Зингер: до него больше километра, из одного места другое не разглядеть
 cen:{a:k=>{const d=far(k.b,[[CX,0],[CX+240,300]]),n=k.name;return/^Нева/.test(n)||!(ZING.test(n)||/^деревья/.test(n)&&d>520||/^(земля|берег)/.test(n)&&d>900||/^квартал/.test(n)&&d>1250)},
  b:k=>{const d=far(k.b,[[CX+1310,60]]),n=k.name;return/^(Нева|Исаакий верх)/.test(n)||!(ISA.test(n)||/^деревья/.test(n)&&d>650||/^(земля|берег)/.test(n)&&d>900||/^квартал/.test(n)&&d>1250)}},
 fon:{'':()=>true}};
// место из places/: комнатам и карте проходов нужна вся сетка сразу, поэтому режем готовую
const get=u=>fetch(new URL('../places/'+u,import.meta.url)).then(r=>{if(!r.ok)throw new Error(u+': '+r.status);return r.json()});
async function place(id,out){const[K,def]=await Promise.all([import('./mesto_kit.js'),get(id+'/place.json')]),[topo,b,p]=await Promise.all([get(id+'/topo.json'),import('../places/'+id+'/build.js'),def.pics?import('../places/'+id+'/pics.js'):null]);const o=K.make(def,topo,b.default,p?.default);return{m:cut(o.m,out),nav:o.nav,rooms:o.rooms,seats:o.seats,marks:o.marks,paths:o.paths,log:o.log,walkQ:o.walkQ,water:o.water,def}}
// собрать часть мира; out получает куски по одному. Работает и в отдельном потоке, и на странице
export async function part(w,p,out){if(w==='p')return place(p,out);const m=new Stream(KEEP[w][p],out);let o;
 if(w==='m'){const[a,v,s,l]=await Promise.all([import('./world.js'),import('./venues.js'),import('./street.js'),import('./liteyny.js')]);a.buildWorld(m);o={V:JSON.parse(JSON.stringify(v.V)),CARS:s.CARS,LBOX:l.LBOX,LCIRC:l.LCIRC}}
 else if(w==='cen'){const a=await import('./center.js');a.buildCenter(m);o={circ:a.CCIRC,road:a.ROAD,walk:a.WALK,seats:a.SEATS}}
 else{const a=await import('./fontanka.js');a.buildFontanka(m);o={circ:a.FCIRC,road:a.FROAD,walk:a.FWALK,seats:a.FSEAT}}
 m.end();return{...o,m:{n:m.B+m.n,n0:m.n0,lights:m.lights,probes:m.probes}}}
// готовая сетка (место из places/) — теми же кусками
export const cut=(m,out)=>{for(const k of m.chunks)for(const q of pieces(m,k))out(pack(m,q));return{n:m.n,n0:m.chunks[m.chunks.length-1].v0,lights:m.lights,probes:m.probes}};
