// Часть мира для телефона собирается в отдельном потоке и уходит на страницу по кускам
import {part} from './kuski.js';
onmessage=async e=>{const{w,p}=e.data;try{const o=await part(w,p,k=>postMessage({k},[k.vb,k.ib]));postMessage(o)}catch(x){postMessage({error:String(x?.stack??x)})}close()};
