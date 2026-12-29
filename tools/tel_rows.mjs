// Строки снимка света, нужные каждой части города на телефоне. Тот же счёт, что в r.light (game/js/tel.js)
import {createReadStream} from 'node:fs';
import {createGunzip} from 'node:zlib';
import {pipeline} from 'node:stream/promises';
import {size1} from '../game/js/gotovo.js';
const [w,p,flag]=process.argv.slice(2),C=[],take=k=>C.push([k.c.v0,k.c.v1]);
if(flag==='--packed'){
 // pack_tel.py уже проверил свежесть. Те же v0/v1, что видит телефон, без повторного построения города.
 if(!/^(ms|ml|mb|cena|cenb)$/.test(w+p))throw Error('Неизвестный район');
 const url=new URL('../game/assets/t/geo_'+w+p+'.bin',import.meta.url);
 // Формат gotovo.js. Достаточно заголовка. Остаток потока пропускаем через gzip для проверки CRC.
 let len=0,n=0,bytes=0;const blocks=[];
 await pipeline(createReadStream(url),createGunzip(),async stream=>{
  for await(const b of stream){
   bytes+=b.length;
   if(len&&n>=len)continue;
   blocks.push(b);n+=b.length;
   if(!len&&n>=4){
    len=4+Buffer.concat(blocks).readUInt32LE(0);
    if(len>8*1024*1024)throw Error('Повреждён заголовок '+w+p)
   }
  }
 });
 if(!len||n<len)throw Error('Нет описания '+w+p);
 const header=JSON.parse(Buffer.concat(blocks).toString('utf8',4,len));
 for(const c of header.C){
  if(!(c.v0>=0&&c.v0<c.v1&&c.v1<=header.o.m.n))throw Error('Неверные вершины '+w+p);
  take({c});len+=size1(c)
 }
 if(!C.length||bytes<len)throw Error('Неполная геометрия '+w+p)
}else{
 await import('../game/js/mat.js');
 const {part}=await import('../game/js/kuski.js');
 await part(w,p,take)
}
const L=[];for(const c of C.sort((a,b)=>a[0]-b[0])){const a=c[0]>>11,b=(c[1]-1>>11)+1,l=L[L.length-1];if(l&&a<=l[1]+8)l[1]=Math.max(l[1],b);else L.push([a,b])}
console.log(JSON.stringify(L));
