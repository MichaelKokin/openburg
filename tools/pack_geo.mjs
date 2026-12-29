// Готовая сборка города для телефона: node tools/pack_geo.mjs [m- ms ml mb cena cenb fon veshi, имя места]   — без слов делает всё.
// Переделывать после каждой правки геометрии (world, venues, street, liteyny, bridge, skver, center*, singer*, dome, fontanka, kuski); проверка: node tools/pack_geo.mjs проверка
import fs from 'fs';import zlib from 'zlib';import path from 'path';import crypto from 'crypto';import assert from 'assert';import {fileURLToPath} from 'url';
import {Worker,isMainThread,workerData,parentPort} from 'worker_threads';
import '../game/js/mat.js';import {part} from '../game/js/kuski.js';import {QP,QU,guess,open1,size1,gotovo} from '../game/js/gotovo.js';import {MATS} from '../game/js/shaders.js';
const R=path.dirname(path.dirname(fileURLToPath(import.meta.url))),T=R+'/game/assets/t/',ALL={'m-':['m','-'],ms:['m','s'],ml:['m','l'],mb:['m','b'],cena:['cen','a'],cenb:['cen','b'],fon:['fon',''],veshi:['veshi','']},PL=JSON.parse(fs.readFileSync(R+'/game/places/index.json')).map(p=>p.id);
// места из game/places: свет считан по этой же сборке. Телефон, который строит дом сам, может ошибиться на пару точек, и свет к нему не подойдёт
for(const id of PL)ALL['p_'+id]=['p',id];const key=k=>PL.includes(k)?'p_'+k:k;
const zz=x=>((x<<1)^(x>>31))>>>0;
// на телефоне у стёкол, листвы и вещей свои короткие программы (MATS в shaders.js): чужой материал там выйдет серым, поэтому ловим его здесь
function mats(k){const c=k.c,I=k.w===2?new Uint16Array(k.ib):new Uint32Array(k.ib),V=new Int8Array(k.vb),see=(a,b,ok,t)=>{for(let i=a;i<b;i+=3){if(I[i]===I[i+1]||I[i]===I[i+2])continue;const m=V[I[i]*28+15];if(m<90&&!ok(m))throw new Error(`материал ${m} в «${c.name}» не из списка «${t}»: допишите его в MATS, game/js/shaders.js`)}},g=c.i1+c.g1-c.g0;see(c.i1,g,m=>MATS[5].includes(m),'стёкла');if(c.name==='вещи')see(c.i0,c.i1,m=>MATS[7].includes(m),'вещи');else{const o=c.io??c.i1;see(c.i0,o,m=>![22,23,39,40,41].includes(m),'сплошное');see(o,c.i1,m=>MATS[3].includes(m),'вырезанное')}}
function squeeze(k){const N=k.vb.byteLength/28,F=new Float32Array(k.vb),U=new Uint32Array(k.vb),I=k.w===2?new Uint16Array(k.ib):new Uint32Array(k.ib),c={...k.c,w:k.w,m:[],k:[],o:[]},Q=k.q??QP,P=[];if(k.q)c.q=k.q;
 for(let a=0;a<7;a++){const x=new Int32Array(N),bit=a===3||a===6,o=a<3?Math.floor((k.c.b[a]+k.c.b[a+3])/2):0;if(a<3)c.o.push(o);
  for(let i=0;i<N;i++){const v=F[i*7+a];if(!bit&&!Number.isFinite(v))throw new Error('не число в «'+k.c.name+'»');const q=bit?U[i*7+a]|0:Math.round(a<3?(v-o)*Q:v*QU);if(!bit&&Math.abs(q)>2**31-1)throw new Error('не влезает «'+k.c.name+'» '+v);x[i]=q}
  let best=null;for(const m of[0,1,2]){const z=new Uint32Array(N);let hi=0;for(let i=0;i<N;i++){const e=bit?(x[i]^guess(x,i,m))>>>0:zz(x[i]-guess(x,i,m)|0);z[i]=e;if(e>hi)hi=e}const n=hi>0xffffff?4:hi>0xffff?3:hi>0xff?2:hi?1:0,b=new Uint8Array(N*n);for(let t=0;t<n;t++)for(let i=0;i<N;i++)b[t*N+i]=z[i]>>>(t*8);const s=zlib.deflateRawSync(b,{level:6}).length;if(!best||s<best.s)best={s,b,m,n}}
  c.m.push(best.m);c.k.push(best.n);P.push(best.b)}
 const n=I.length,J=new Uint8Array(n*k.w);let h=0;for(let i=0;i<n;i++){const v=I[i],e=zz(k.w===2?(h-v)<<16>>16:h-v);J[i]=e;J[n+i]=e>>>8;if(k.w>2){J[2*n+i]=e>>>16}if(v>=h)h=v+1}P.push(J);
 const b=Buffer.concat(P);assert.equal(b.length,size1(c));
 // сразу обратно: место не дальше полумиллиметра, остальное точь-в-точь
 const d=open1(c,new Uint8Array(b)),f=new Float32Array(d.vb),u=new Uint32Array(d.vb),e=new Float32Array(3);for(let i=0;i<N;i++)for(let a=0;a<7;a++){const j=i*7+a;if(a===3||a===6)assert.equal(u[j],U[j]);else assert(Math.abs(f[j]-F[j])<=(a<3?.6/Q+Math.abs(F[j])*2e-7:.6/QU+Math.abs(F[j])*2e-7),k.c.name+' '+a+' '+f[j]+' '+F[j])}
 assert(Buffer.from(d.ib).equals(Buffer.from(k.ib)));assert.deepEqual(d.c,k.c);return{c,b}}
// машины, трамвай, посуда и прочие вещи — одной сеткой, порядок треугольников не трогаем
async function veshi(out){const{buildProps}=await import('../game/js/props.js'),m=buildProps(),n=m.n,vb=new ArrayBuffer(n*28),D=new Uint32Array(vb),A=[m.pos,m.nrm,m.uv,m.col].map(a=>new Uint32Array(a.buffer,a.byteOffset));for(let i=0,j=0;i<n;i++){D[j++]=A[0][i*3];D[j++]=A[0][i*3+1];D[j++]=A[0][i*3+2];D[j++]=A[1][i];D[j++]=A[2][i*2];D[j++]=A[2][i*2+1];D[j++]=A[3][i]}
 const F=new Float32Array(vb),b=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(let i=0;i<n;i++)for(let a=0;a<3;a++){b[a]=Math.min(b[a],F[i*7+a]);b[a+3]=Math.max(b[a+3],F[i*7+a])}const I=new Uint32Array(m.ni+m.gidx.length);I.set(m.idx.subarray(0,m.ni));I.set(m.gidx,m.ni);
 out({c:{name:'вещи',v0:0,v1:n,i0:0,i1:m.ni,g0:0,g1:m.gidx.length,b},vb,ib:I.buffer,w:4,q:16384});return{ch:m.chunks.map(({name,i0,i1,g0,g1})=>({name,i0,i1,g0,g1}))}}
async function one(id){globalThis.fetch=async u=>new Response(fs.readFileSync(fileURLToPath(u)));const[w,p]=ALL[id],C=[],B=[];let v=0,raw=0;const o=await(w==='veshi'?veshi:q=>part(w,p,q))(k=>{mats(k);const q=squeeze(k);C.push(q.c);B.push(q.b);v+=k.vb.byteLength/28;raw+=k.vb.byteLength+k.ib.byteLength});
 const A=[];const flat=x=>{if(ArrayBuffer.isView(x)){A.push(Buffer.from(x.buffer,x.byteOffset,x.byteLength));return{$:x.constructor.name,n:x.byteLength}}if(Array.isArray(x)){const a=x.map(flat),K=Object.keys(x).filter(k=>!/^\d+$/.test(k));if(!K.length)return a;const p={};for(const k of K)p[k]=flat(x[k]);return{$:'+',a,p}}if(x&&typeof x==='object'){if(x.constructor!==Object)throw new Error('не упаковать '+x.constructor.name);const r={};for(const k in x)if(x[k]!==undefined)r[k]=flat(x[k]);return r}if(typeof x==='function'||typeof x==='number'&&!Number.isFinite(x))throw new Error('не упаковать '+x);return x};
 const J=JSON.stringify({o:flat(o),C});
 const j=Buffer.from(J),l=Buffer.alloc(4);l.writeUInt32LE(j.length);const bytes=Buffer.concat([l,j,...A,...B]);
 // Повторная сборка. Сравниваем все байты, включая сетки прохода. При совпадении не сжимаем заново.
 const file=T+'geo_'+id+'.bin';
 let z;
 if(fs.existsSync(file)){
  const prev=fs.readFileSync(file);
  try{if(zlib.gunzipSync(prev,{maxOutputLength:bytes.length}).equals(bytes))z=prev}
  catch(e){if(!['Z_DATA_ERROR','Z_BUF_ERROR','ERR_BUFFER_TOO_LARGE'].includes(e.code))throw e}
 }
 const same=!!z;
 if(!z)z=zlib.gzipSync(bytes,{level:9});
 return{id,z,same,C:C.length,v,raw,j:j.length,a:A.reduce((a,b)=>a+b.length,0),o}}
// от каких файлов зависит сборка: всё, что тянет за собой kuski.js
const GOROD=['mat.js','world.js','venues.js','street.js','liteyny.js','center.js','fontanka.js','gotovo.js','props.js'];
function src(L){const S=new Set(),J=R+'/game/js/',go=f=>{if(S.has(f)||!fs.existsSync(J+f))return;S.add(f);for(const m of fs.readFileSync(J+f,'utf8').matchAll(/(?:from|import\()\s*'\.\/([\w.]+\.js)'/g))go(m[1])};L.forEach(go);return[...S].sort()}
const sum=(L,D='')=>{const h=crypto.createHash('sha1');for(const f of src(L))h.update(f+'\0').update(fs.readFileSync(R+'/game/js/'+f));for(const f of D?['place.json','topo.json','build.js','pics.js']:['../../js/kuski.js']){const q=R+'/game/places/'+(D||'x')+'/'+f;if(fs.existsSync(q)||!D)h.update(f+'\0').update(fs.readFileSync(D?q:R+'/game/js/kuski.js'))}return h.digest('hex').slice(0,12)};
const sums=()=>({s:sum(GOROD),...Object.fromEntries(PL.map(p=>['p_'+p,sum(['mat.js','mesto_kit.js','gotovo.js'],p)]))});
if(!isMainThread){const r=await one(workerData);const f=T+'geo_'+r.id+'.bin';/* и сразу читаем тем же путём, что телефон */globalThis.fetch=async()=>new Response(r.z);let n=0;const o=await gotovo(f,()=>n++),same=(a,b,p)=>{if(b===undefined)return a===undefined;if(b&&typeof b==='object'){assert.equal(a?.constructor,b.constructor,p);const K=Object.keys(b);for(const k of K)same(a[k],b[k],p+'.'+k)}else assert(Object.is(a,b)||a===b,p+' '+a+' '+b)};same(o,r.o,'o');assert.equal(n,r.C);if(!r.same)fs.writeFileSync(f,r.z);else console.log(r.id,'без изменений');parentPort.postMessage({...r,o:0,z:r.z.length})}
else{const a=process.argv.slice(2),M=T+'geo.json';if(a[0]==='проверка'){const j=JSON.parse(fs.readFileSync(M)),n=sums(),bad=Object.keys(n).filter(k=>n[k]!==j[k]);console.log(bad.length?'ГОТОВАЯ СБОРКА УСТАРЕЛА ('+bad.map(k=>k==='s'?'город':k.slice(2)).join(', ')+'): node tools/pack_geo.mjs':'готовая сборка свежая');process.exit(bad.length?1:0)}
 const L=(a.length?a.map(key):Object.keys(ALL)).slice(),was=fs.existsSync(M)?JSON.parse(fs.readFileSync(M)):{},done=new Set(L),n=sums();
 // Можно продолжить прерванную проверку. Только результаты, которые воркер действительно
 // собрал и прочитал обратно при тех же входных данных и которые с тех пор побайтно не менялись.
 const memo=R+'/tmp/geo-verified',resume=process.env.GEO_RESUME==='1';
 const signature=crypto.createHash('sha256').update(fs.readFileSync(fileURLToPath(import.meta.url))).update(process.version).digest('hex');
 const token=id=>{
  const file=T+'geo_'+id+'.bin';
  if(!fs.existsSync(file))return '';
  return [signature,id,n[id]??n.s,crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')].join(' ')
 };
 if(resume)fs.mkdirSync(memo,{recursive:true});
 async function run(){
  while(L.length){
   const id=L.shift();
   if(!Object.hasOwn(ALL,id))throw Error('Неизвестный пакет '+id);
   const record=memo+'/'+id,prev=resume&&fs.existsSync(record)&&fs.readFileSync(record,'utf8');
   if(prev&&prev===token(id)){console.log(id,'уже проверен');continue}
   await new Promise((ok,no)=>{
    const w=new Worker(new URL(import.meta.url),{workerData:id});let passed=false;
    w.on('message',r=>{
     passed=r.id===id;
     console.log(id.padEnd(5),r.C,'кусков ·',(r.v/1e6).toFixed(2),'млн точек · сырое',(r.raw/2**20).toFixed(1),'→',(r.z/2**20).toFixed(2),'МБ · описание',(r.j/1024|0)+'к · сетки',(r.a/1024|0)+'к')
    });
    w.on('error',no);w.on('exit',c=>c||!passed?no(new Error(id+' '+c)):ok())
   });
   if(resume){
    assert.deepEqual(sums(),n,'За время упаковки изменились исходники');
    fs.writeFileSync(record,token(id))
   }
  }
 }
 // На общем сервере можно ограничить пиковую память, например GEO_JOBS=1.
 const jobs=Math.min(4,Math.max(1,Number.parseInt(process.env.GEO_JOBS,10)||4));
 await Promise.all(Array.from({length:jobs},run));
 assert.deepEqual(sums(),n,'За время упаковки изменились исходники');
 for(const k in n)if(k==='s'?Object.keys(ALL).every(q=>/^p_/.test(q)||done.has(q)):done.has(k))was[k]=n[k];for(const k in was)if(!(k in n))delete was[k];fs.writeFileSync(M,JSON.stringify(was)+'\n');console.log('исходники:',src(GOROD).join(' '))}
