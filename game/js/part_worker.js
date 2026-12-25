// Часть мира для телефона приходит готовой (gotovo.js), а если файла нет — строится здесь. Всё в отдельном потоке, на страницу уходит по кускам
import {gotovo} from './gotovo.js';
onmessage=async e=>{const{w,p,u}=e.data,out=k=>postMessage({k},[k.vb,k.ib]);let n=0;try{let o=null;if(u)try{o=await gotovo(u,k=>{n++;out(k)})}catch(x){if(n)throw x}
 if(!o&&w==='veshi')throw new Error('вещей нет');if(!o){const{part}=await import('./kuski.js');o=await part(w,p,out)}postMessage(o)}catch(x){postMessage({error:String(x?.stack??x),n})}close()};
