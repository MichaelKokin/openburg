// Улица строится в стороне, чтобы карта не замирала. И сразу в три потока: Некрасова с барами, Литейный с мостом и голова Маяковского друг от друга не зависят, а голова одна считается почти столько же, сколько остальной город.
// Части и их порядок — те же, что в world.js: по номерам вершин лежит посчитанный свет. Разойдутся — игра напишет «свет не совпал с геометрией».
import './mat.js';import {Mesh} from './mesh.js';import {street,monument,CARS} from './street.js';import {venues,V} from './venues.js';import {liteyny,LBOX,LCIRC} from './liteyny.js';import {bridge} from './bridge.js';import './podp.js';
const P=[m=>{street(m);venues(m,['f451','hroniki','redrum','par','vino'])},m=>{liteyny(m);venues(m,['podp']);bridge(m)},monument],SH=[['pos',3,Float32Array],['nrm',4,Int8Array],['uv',2,Float32Array],['col',4,Uint8Array]],me=+self.name||0;
// одна часть. Из залов отдаём только те, что она изменила
function part(i){const was={};for(const k in V)was[k]=JSON.stringify(V[k]);const c=[CARS,LBOX,LCIRC].map(a=>a.length),m=new Mesh();P[i](m);m.end();const o={n:m.n,ni:m.ni,idx:m.idx,gidx:Uint32Array.from(m.gidx),chunks:m.chunks,lights:m.lights,probes:m.probes,V:{},L:[CARS,LBOX,LCIRC].map((a,j)=>a.slice(c[j]))};for(const[k]of SH)o[k]=m[k];for(const k in V){const s=JSON.stringify(V[k]);if(s!==was[k])o.V[k]=JSON.parse(s)}return o}
if(me){postMessage({up:1});postMessage(...(o=>[o,[o.pos.buffer,o.nrm.buffer,o.uv.buffer,o.col.buffer,o.idx.buffer,o.gidx.buffer]])(part(me)));close()}
else{
 // Помощников сначала ждём: в Сафари их файлы грузятся через этот поток, и пока он считает, они не начнут. Не дали второй поток или он упал — считаем эту часть сами
 const far=i=>{let up,ok;const f={up:new Promise(r=>up=r),o:new Promise(r=>ok=r)},no=e=>{e?.preventDefault?.();up();ok(null)};try{const w=new Worker(new URL(import.meta.url),{type:'module',name:String(i)});w.onmessage=e=>e.data.up?up():ok(e.data);w.onerror=w.onmessageerror=no}catch{no()}return f},
  F=[1,2].map(far);await Promise.race([Promise.all(F.map(f=>f.up)),new Promise(r=>setTimeout(r,5e3))]);const A=[part(0)];for(const[i,f]of F.entries())A.push(await f.o??part(i+1));
 const sum=k=>A.reduce((s,a)=>s+a[k],0),N=sum('n'),g=A.reduce((s,a)=>s+a.gidx.length,0),o={n:N,ni:sum('ni'),chunks:[],lights:[],probes:[]};
 // сшиваем по одному столбцу и сразу отпускаем куски: вторая копия всей улицы в памяти не лежит
 for(const[k,z,T]of SH){const r=o[k]=new T(N*z);let j=0;for(const a of A){r.set(a[k].subarray(0,a.n*z),j);j+=a.n*z;a[k]=null}}
 o.idx=new Uint32Array(o.ni);o.gidx=new Uint32Array(g);const W=JSON.parse(JSON.stringify(V)),L=[[],[],[]];let v=0,i=0,e=0;
 for(const a of A){for(let k=0;k<a.ni;k++)o.idx[i+k]=a.idx[k]+v;a.idx=null;for(let k=0;k<a.gidx.length;k++)o.gidx[e+k]=a.gidx[k]+v;
  for(const c of a.chunks){c.v0+=v;c.v1+=v;c.i0+=i;c.i1+=i;c.g0+=e;c.g1+=e;o.chunks.push(c)}for(const k of['lights','probes'])for(const q of a[k])o[k].push(q);Object.assign(W,a.V);a.L.forEach((q,j)=>L[j].push(...q));v+=a.n;i+=a.ni;e+=a.gidx.length}
 postMessage({m:o,V:W,CARS:L[0],LBOX:L[1],LCIRC:L[2]},[o.pos.buffer,o.nrm.buffer,o.uv.buffer,o.col.buffer,o.idx.buffer,o.gidx.buffer]);close()}
