// Часть мира для телефона приходит готовой (gotovo.js), а если файла нет — строится здесь. Всё в отдельном потоке, на страницу уходит по кускам
import {gotovo} from './gotovo.js';import {feed,take} from './zaran.js';
let job=null;// файл уже качается, а строить ещё не просили
onmessage=async e=>{if(e.data.hold){job={...e.data,f:feed(e.data.u)};job.f.all.then(()=>postMessage({got:1}));return}const{w,p,u,f}=e.data.go?job:e.data,out=k=>postMessage({k},[k.vb,k.ib]);let n=0;try{let o=null;if(u)try{o=await gotovo(u,k=>{n++;out(k)},u=>take(f,u))}catch(x){if(n)throw x}
 if(!o&&w==='veshi')throw new Error('вещей нет');if(!o){const{part}=await import('./kuski.js');o=await part(w,p,out)}postMessage(o)}catch(x){postMessage({error:String(x?.stack??x),n})}close()};
