// Готовая сборка города для телефона. Часть мира один раз построена на компьютере (tools/pack_geo.mjs) теми же функциями из kuski.js,
// ужата и лежит в assets/t/geo_*.bin: телефон её скачивает, а не считает дома по дюжине секунд. Нет файла — kuski.js построит сам.
// Файл — gzip, внутри: длина описания, описание (JSON), дальше куски подряд. Вершина разложена по столбцам: разность с предсказанием, байты по плоскостям.
export const QP=2048,QU=65536;// место — до полумиллиметра (у вещей, c.q, в восемь раз точнее), uv — до 1/65536
const un=z=>(z>>>1)^-(z&1);
// предсказание: 0 — прошлая вершина; 1 — четвёртый угол карточки по трём прошлым, остальные по прошлой; 2 — та же вершина прошлой карточки
export const guess=(x,i,m)=>m===2?(i>3?x[i-4]:i?x[i-1]:0):m===1&&(i&3)===3?x[i-1]-x[i-2]+x[i-3]|0:i?x[i-1]:0;
export function open1(c,b){const N=c.v1-c.v0,ni=c.i1-c.i0+c.g1-c.g0,vb=new ArrayBuffer(N*28),F=new Float32Array(vb),U=new Uint32Array(vb),x=new Int32Array(N);let p=0;const w=c.w;
 for(let a=0;a<7;a++){const m=c.m[a],k=c.k[a],P=[];for(let t=0;t<k;t++){P.push(p);p+=N}const[p0,p1,p2,p3]=P,bit=a===3||a===6;
  for(let i=0;i<N;i++){let z=0;if(k>0)z=b[p0+i];if(k>1)z|=b[p1+i]<<8;if(k>2)z|=b[p2+i]<<16;if(k>3)z|=b[p3+i]<<24;x[i]=bit?z^guess(x,i,m):un(z>>>0)+guess(x,i,m)|0}
  if(bit)for(let i=0,j=a;i<N;i++,j+=7)U[j]=x[i];else{const s=a<3?1/(c.q??QP):1/QU,o=a<3?c.o[a]:0;for(let i=0,j=a;i<N;i++,j+=7)F[j]=x[i]*s+o}}
 const I=new(w===2?Uint16Array:Uint32Array)(ni);let h=0;for(let i=0;i<ni;i++){let z=b[p+i]|b[p+ni+i]<<8;if(w>2)z|=b[p+2*ni+i]<<16;const v=w>2?h-un(z):h-un(z)&65535;I[i]=v;if(v>=h)h=v+1}
 const{w:_,m:_m,k:_k,o:_o,q:_q,...d}=c;return{c:d,vb,ib:I.buffer,w}}
export const size1=c=>(c.v1-c.v0)*c.k.reduce((a,b)=>a+b,0)+(c.i1-c.i0+c.g1-c.g0)*c.w;
// читает файл по мере скачивания и отдаёт куски по одному: в памяти только тот, что распаковывается
export async function gotovo(url,out,got=fetch){if(typeof DecompressionStream==='undefined')return null;const r=await got(url);if(!r.ok||!r.body)return null;
 const rd=r.body.pipeThrough(new DecompressionStream('gzip')).getReader();let q=[],n=0;
 const take=async k=>{while(n<k){const{done,value}=await rd.read();if(done)throw new Error('файл оборвался');q.push(value);n+=value.length}const o=new Uint8Array(k);let j=0;while(j<k){const v=q[0],m=Math.min(v.length,k-j);o.set(m<v.length?v.subarray(0,m):v,j);j+=m;if(m<v.length)q[0]=v.subarray(m);else q.shift()}n-=k;return o};
 const L=new DataView((await take(4)).buffer).getUint32(0,true),J=JSON.parse(new TextDecoder().decode(await take(L))),all=J.C.length,TA={Uint8Array,Int8Array,Uint16Array,Int16Array,Uint32Array,Int32Array,Float32Array};
 // числовые сетки (где дорога, где тротуар) лежат сразу за описанием в том же порядке
 const back=async x=>{if(!x||typeof x!=='object')return x;if(x.$==='+')return Object.assign(await back(x.a),await back(x.p));if(x.$)return new TA[x.$]((await take(x.n)).buffer);for(const k in x){const v=x[k];if(v&&typeof v==='object')x[k]=await back(v)}return x};const o=await back(J.o);
 for(let i=0;i<all;i++){const c=J.C[i],k=open1(c,await take(size1(c)));k.p=(i+1)/all;/* получатель может попросить подождать */await out(k)}return o}
