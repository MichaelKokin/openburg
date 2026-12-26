// Часть мира для телефона приходит готовой (gotovo.js), а если файла нет — строится здесь. Всё в отдельном потоке, на страницу уходит по кускам
import {gotovo} from './gotovo.js';import {feed,take} from './zaran.js';
let job=null;// файл уже качается, а строить ещё не просили
// страница не успевает отдавать куски видеокарте — ждём её: иначе на входе в памяти разом лежит вся часть города, это десятки мегабайт
const MNOGO=6e6;let fly=0,ring=null;
onmessage=async e=>{if(e.data.ok!==undefined){fly-=e.data.ok;if(ring&&fly<MNOGO){ring();ring=null}return}if(e.data.hold){job={...e.data,f:feed(e.data.u)};job.f.all.then(()=>postMessage({got:1}));return}const{w,p,u,f}=e.data.go?job:e.data,out=k=>{fly+=k.vb.byteLength+k.ib.byteLength;postMessage({k},[k.vb,k.ib]);if(fly>=MNOGO)return new Promise(s=>{ring=s})};let n=0;try{let o=null;if(u)try{o=await gotovo(u,k=>{n++;return out(k)},u=>take(f,u))}catch(x){if(n)throw x}
 if(!o&&w==='veshi')throw new Error('вещей нет');if(!o){await import('./mat.js');const{part}=await import('./kuski.js');o=await part(w,p,out)}postMessage(o)}catch(x){postMessage({error:String(x?.stack??x),n})}close()};
