// Выгрузка сцены для расчёта света
import {readFileSync,writeFileSync} from 'node:fs';import '../game/js/mat.js';import {M} from '../game/js/mesh.js';
const out=process.argv[2],W=process.argv[3]??'';// place:имя — место из game/places
const place=async id=>{const rd=f=>JSON.parse(readFileSync(new URL('../game/places/'+id+'/'+f,import.meta.url),'utf8')),def=rd('place.json'),K=await import('../game/js/mesto_kit.js'),b=await import('../game/places/'+id+'/build.js'),p=def.pics?await import('../game/places/'+id+'/pics.js'):null;return K.make(def,rd('topo.json'),b.default,p?.default).m};
const m=W.startsWith('place:')?await place(W.slice(6)):W==='center'?(await import('../game/js/center.js')).buildCenter():W==='fontanka'?(await import('../game/js/fontanka.js')).buildFontanka():(await import('../game/js/world.js')).buildWorld();const n=m.n;
const alb=[.72,.42,.36,.72,.78,.42,.45,.72,.16,.34,.4,.4,.6,.85,.5,.3];const A=k=>k<16?alb[k]:({16:.5,17:.6,18:.7,19:0,20:.12,21:.6,22:.7,24:.6,26:.05,27:.6,28:.5,29:.6,31:.12,32:.4,33:.4,34:.6,35:.6,36:.45,37:.72,38:.1,39:.3,40:.5}[k]??.5);
const buf=new Float32Array(n*3);const kind=new Uint8Array(n);for(let i=0;i<n;i++){const k=m.nrm[i*4+3],a=A(k);for(let c=0;c<3;c++)buf[i*3+c]=k===38?.07:Math.min(.85,Math.pow(m.col[i*4+c]/255,2.2)*(k===20?1:a/.72));
 // старые фасады для расчёта света: гладь стены выше первого этажа берёт свет с площадки (как 35), лепнина и трубы — из своей точки, окно — как 20, решётка — как листва, буквы не мешают
 kind[i]=k===37?(m.nrm[i*4+1]===0&&m.pos[i*3+1]>4.4&&!(m.col[i*4+3]&64)?35:0):({38:20,39:22,40:19})[k]??k}
const L=m.lights,zs=[...new Set(L.map(l=>l.zone).concat(m.probes.map(p=>p[3])))];
const lb=new Float32Array(L.length*8);L.forEach((l,i)=>lb.set([...l.p,...l.c,l.r,l.g],i*8));const pb=new Float32Array(m.probes.length*3);m.probes.forEach((p,i)=>pb.set(p.slice(0,3),i*3));
const h=new Uint32Array([n,m.ni/3,L.length,m.probes.length]);const nr=new Float32Array(n*3);for(let i=0;i<n*3;i++)nr[i]=m.nrm[(i/3|0)*4+i%3]/127;
writeFileSync(out,Buffer.concat([h,m.pos.slice(0,n*3),nr,buf,m.idx.slice(0,m.ni),lb,pb].map(a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength)).concat([Buffer.from(kind)])));
writeFileSync(process.argv[4]??out+'.n0',String(m.chunks[m.chunks.length-1].v0));console.log('вершин',n,'треуг',m.ni/3,'ламп',L.length,'зондов',m.probes.length);
