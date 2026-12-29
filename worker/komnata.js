// Совместные прогулки. Комната ничего не хранит: помнит, где кто стоит, пока он на связи, и пересказывает остальным.
//   от гостя:    {…}          где я и как выгляжу (собирает game/js/net.js), «ping» раз в полминуты
//   от комнаты:  {vse:[[кто,{…}],…]} при входе, {kto,d:{…}} когда кто-то двинулся, {kto} когда ушёл
import {DurableObject} from 'cloudflare:workers';import {gost,hex,svoj} from './gost.js';
const KOMNAT=12,MEST=20,ODNOMU=5,DLINA=700;   // комнат, мест в комнате, вкладок с одного адреса, знаков в сообщении
const V_SEKUNDU=12,ZAPAS=40,TISHINA=150e3;    // сообщений в секунду, запас на рывок, сколько ждать молчащего

// первая комната, где есть место: так люди собираются вместе, а не по одному. Полную помним полминуты: при наплыве не спрашиваем заново все двенадцать
const polna=[];
export async function vojti(q,env){
 if(q.headers.get('upgrade')!=='websocket')return new Response('Сюда ходят через игру.',{status:426});
 if(!svoj(q))return new Response(null,{status:403});
 for(let i=1;i<=KOMNAT;i++){if(polna[i]>Date.now())continue;const r=await env.KOMNATA.get(env.KOMNATA.idFromName('k'+i)).fetch(q);
  if(r.status===503)polna[i]=Date.now()+3e4;else if(r.status!==429)return r}
 return new Response(null,{status:503})}

export class Komnata extends DurableObject{
 constructor(c,env){super(c,env);this.S=new Map();c.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping','pong'))}
 async fetch(q){
  const k=await gost(q,this.ctx.id),L=this.live();
  if(L.length>=MEST)return new Response(null,{status:503});
  if(k&&L.filter(w=>w.deserializeAttachment().k===k).length>=ODNOMU)return new Response(null,{status:429});
  const{0:a,1:b}=new WebSocketPair(),kto=hex(crypto.getRandomValues(new Uint8Array(6)));
  this.ctx.acceptWebSocket(b);b.serializeAttachment({kto,k,at:Date.now(),d:null});
  b.send(JSON.stringify({vse:L.map(w=>w.deserializeAttachment()).filter(x=>x.d).map(x=>[x.kto,x.d])}));
  return new Response(null,{status:101,webSocket:a})}
 // кто на связи; замолчавших провожаем
 live(){const now=Date.now(),L=[];for(const w of this.ctx.getWebSockets()){if(w.readyState!==1)continue;
   const t=Math.max(w.deserializeAttachment().at,this.ctx.getWebSocketAutoResponseTimestamp(w)?.getTime()??0);if(now-t>TISHINA)this.out(w);else L.push(w)}return L}
 webSocketMessage(w,m){
  if(typeof m!=='string'||m.length>DLINA)return this.out(w,1009);
  const x=w.deserializeAttachment(),now=Date.now(),s=this.S.get(x.kto)??{n:ZAPAS,t:now};
  s.n=Math.min(ZAPAS,s.n+(now-s.t)/1e3*V_SEKUNDU)-1;s.t=now;this.S.set(x.kto,s);if(s.n<0)return this.out(w,1008);
  let d;try{d=JSON.parse(m)}catch{}if(!d||typeof d!=='object'||Array.isArray(d))return this.out(w,1008);
  w.serializeAttachment({...x,at:now,d});this.all({kto:x.kto,d},w)}
 webSocketClose(w){this.out(w)}
 webSocketError(w){this.out(w)}
 out(w,code=1000){const{kto}=w.deserializeAttachment();this.S.delete(kto);try{w.close(code)}catch{}this.all({kto},w)}
 all(o,but){const s=JSON.stringify(o);for(const w of this.ctx.getWebSockets())if(w!==but&&w.readyState===1)try{w.send(s)}catch{}}
}
