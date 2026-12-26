// Строки снимка света, нужные каждой части города на телефоне. Тот же счёт, что в r.light (game/js/tel.js)
import '../game/js/mat.js';import {part} from '../game/js/kuski.js';
const [w,p]=process.argv.slice(2),C=[];await part(w,p,k=>C.push([k.c.v0,k.c.v1]));
const L=[];for(const c of C.sort((a,b)=>a[0]-b[0])){const a=c[0]>>11,b=(c[1]-1>>11)+1,l=L[L.length-1];if(l&&a<=l[1]+8)l[1]=Math.max(l[1],b);else L.push([a,b])}
console.log(JSON.stringify(L));
