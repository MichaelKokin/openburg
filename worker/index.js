// Сервер игры: файлы из game/, совместные прогулки (komnata.js), книга жалоб (kniga.js).
// Работает и на корне своего адреса, и в папке /openburg/ чужого сайта.
import {Komnata,vojti} from './komnata.js';import {Kniga} from './kniga.js';
export {Komnata,Kniga};
const POD='/openburg';

export default{async fetch(q,env){
 const u=new URL(q.url),pod=u.pathname===POD||u.pathname.startsWith(POD+'/')?POD:'';
 if(u.pathname===POD){u.pathname+='/';return Response.redirect(u,301)}
 u.pathname=u.pathname.slice(pod.length);const p=u.pathname;
 if(p==='/komnata')return vojti(q,env);
 if(p==='/kniga'||p.startsWith('/kniga/'))return env.KNIGA.get(env.KNIGA.idFromName('kniga')).fetch(new Request(u,q));
 // Файлы помнит браузер, но каждый раз спрашивает, не поменялись ли они (ETag, ответ 304 без тела):
 // большое не качается дважды, а после обновления игры старое не приходит.
 const r=await env.ASSETS.fetch(new Request(u,q)),l=r.headers.get('location');
 if(r.status===404)return new Response('Такого места в городе нет.',{status:404,headers:{'content-type':'text/plain; charset=utf-8','cache-control':'no-store'}});
 if(!pod||!l?.startsWith('/'))return r;
 const h=new Headers(r.headers);h.set('location',pod+l);return new Response(null,{status:r.status,headers:h})}};
